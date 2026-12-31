import { oklchToHex } from "./hex.js";
import { clamp, parseOklch, type ThemeColors, toOklch } from "./theme-colors.js";
import { contrastOf, contrastRatio, luminanceOf } from "./theme-css.js";

type Key = keyof ThemeColors;

export interface ReadablePair {
  /** The color read as text, an icon or an indicator. */
  text: Key;
  surface: Key;
  /** 4.5 for text, 3 for icons and indicators (WCAG AA). */
  min: 4.5 | 3;
}

/* Foregrounds on the ground, cards and fills are picked black-or-white by
 * contrast, which always clears 4.5, so they are absent here. These are the
 * colors a theme author sets that are read against a surface. */
export const READABLE_PAIRS: ReadablePair[] = [
  { text: "mutedForeground", surface: "background", min: 4.5 },
  { text: "mutedForeground", surface: "card", min: 4.5 },
  { text: "mutedForeground", surface: "muted", min: 4.5 },
  { text: "destructive", surface: "background", min: 4.5 },
  { text: "destructive", surface: "card", min: 4.5 },
  { text: "primary", surface: "background", min: 3 },
  { text: "primary", surface: "card", min: 3 },
  { text: "ring", surface: "background", min: 3 },
];

export interface ReadabilityIssue extends ReadablePair {
  ratio: number;
}

export function findUnreadable(colors: ThemeColors): ReadabilityIssue[] {
  return READABLE_PAIRS.flatMap((pair) => {
    const ratio = contrastRatio(colors[pair.text], colors[pair.surface]);
    return ratio >= pair.min ? [] : [{ ...pair, ratio }];
  });
}

const STEP = 0.01;

function surfacesOf(text: Key): ReadablePair[] {
  return READABLE_PAIRS.filter((pair) => pair.text === text);
}

function clears(candidate: string, colors: ThemeColors, pairs: ReadablePair[]): boolean {
  return pairs.every((pair) => contrastRatio(candidate, colors[pair.surface]) >= pair.min);
}

/**
 * The nearest lightness of the text color that clears every surface it is read
 * on, hue and chroma kept. Null when no lightness can: the surfaces disagree
 * (one dark, one light), and only a different surface fixes that.
 */
export function fixReadable(colors: ThemeColors, text: Key): string | null {
  const parsed = parseOklch(colors[text]);
  if (!parsed) return null;
  const pairs = surfacesOf(text);
  for (let distance = STEP; distance <= 1; distance += STEP) {
    for (const direction of [-1, 1]) {
      const l = parsed.l + direction * distance;
      if (l < 0 || l > 1) continue;
      // ui-text-ok: color channel
      const candidate = toOklch(clamp(Number(l.toFixed(4)), 0, 1), parsed.c, parsed.h);
      if (clears(candidate, colors, pairs)) return candidate;
    }
  }
  return null;
}

const WHITE = "oklch(1 0 0)";
const BLACK = "oklch(0 0 0)";

/** Black or white, whichever reads better on the surface; the mode's own word on a color that does not parse. */
export function foregroundOn(surface: string, mode: "light" | "dark"): string {
  if (!parseOklch(surface)) return mode === "dark" ? WHITE : BLACK;
  return contrastRatio(WHITE, surface) >= contrastRatio(BLACK, surface) ? WHITE : BLACK;
}

const GLASS_FILL = { light: 74, dark: 76 };
const WORDS_MIN = 4.5;
const MUTED_STEP = 0.02;

/** Luminance of a color at `fill` percent over pure black and pure white, mixed in sRGB as the browser does. */
function overAnyWallpaper(hex: string, fill: number): number[] {
  const share = fill / 100;
  return [0, 255].map((wall) => {
    const bytes = [1, 3, 5].map((i) =>
      Math.round(Number.parseInt(hex.slice(i, i + 2), 16) * share + wall * (1 - share)),
    );
    return luminanceOf(`#${bytes.map((byte) => byte.toString(16).padStart(2, "0")).join("")}`);
  });
}

function readsOver(text: string, grounds: number[]): boolean {
  const word = luminanceOf(oklchToHex(text));
  return grounds.every((ground) => contrastOf(word, ground) >= WORDS_MIN);
}

/** The color of a glass panel: the popover, or the first surface the page's own words read on when a look turns it round. */
function glassBase(colors: ThemeColors, mode: "light" | "dark"): GlassBase {
  const page = foregroundOn(colors.background, mode);
  const goes = (["popover", "card"] as const).find(
    (surface) => foregroundOn(colors[surface], mode) === page,
  );
  return goes ?? "background";
}

export type GlassBase = "popover" | "card" | "background";

/** What a glass panel is made of, how many percent of it stay, and the quiet text that reads on it over any wallpaper. */
export function overlayGlass(
  colors: ThemeColors,
  mode: "light" | "dark",
): { base: GlassBase; fill: number; muted: string } {
  const base = glassBase(colors, mode);
  const surface = colors[base];
  const main = parseOklch(foregroundOn(surface, mode));
  const quiet = parseOklch(colors.mutedForeground);
  if (!main || !quiet || !parseOklch(surface)) {
    return { base, fill: 100, muted: colors.mutedForeground };
  }
  const panel = oklchToHex(surface);
  const words = toOklch(main.l, main.c, main.h);
  let fill = GLASS_FILL[mode];
  while (fill < 100 && !readsOver(words, overAnyWallpaper(panel, fill))) fill += 1;

  const grounds = overAnyWallpaper(panel, fill);
  let muted = colors.mutedForeground;
  for (let step = MUTED_STEP; step <= 1 && !readsOver(muted, grounds); step += MUTED_STEP) {
    const toward = (from: number, to: number) => Number((from + (to - from) * step).toFixed(4)); // ui-text-ok: color channel
    muted = toOklch(toward(quiet.l, main.l), toward(quiet.c, main.c), quiet.h);
  }
  return { base, fill, muted };
}
