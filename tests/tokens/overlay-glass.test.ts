import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  contrastRatio,
  foregroundOn,
  getPreset,
  type Material,
  oklchToHex,
  overlayGlass,
  resolveMaterial,
  THEME_PRESETS,
  type ThemeColors,
  themeColorCssVars,
} from "../../src/tokens/index";
import { luminanceOf, parseThemeBlock } from "../../src/tokens/theme-css";

const MODES = ["light", "dark"] as const;
type Mode = (typeof MODES)[number];

const midnight = (mode: Mode): ThemeColors => {
  const preset = getPreset("midnight-glass");
  if (!preset) throw new Error("no midnight-glass");
  return preset.colors[mode];
};

/** The popover at `fill` percent laid on a wallpaper of one pure color, in sRGB as a browser lays it. */
function ground(popover: string, fill: number, wall: 0 | 255): string {
  const hex = oklchToHex(popover);
  return `#${[1, 3, 5]
    .map((i) => Number.parseInt(hex.slice(i, i + 2), 16) * (fill / 100) + wall * (1 - fill / 100))
    .map((n) => Math.round(n).toString(16).padStart(2, "0"))
    .join("")}`;
}

function worstContrast(text: string, colors: ThemeColors, fill: number): number {
  const word = luminanceOf(oklchToHex(text));
  return Math.min(
    ...([0, 255] as const).map((wall) => {
      const under = luminanceOf(ground(colors.popover, fill, wall));
      return (Math.max(word, under) + 0.05) / (Math.min(word, under) + 0.05);
    }),
  );
}

const cases = THEME_PRESETS.flatMap((preset) =>
  MODES.map((mode) => ({ name: `${preset.id} ${mode}`, mode, colors: preset.colors[mode] })),
);

describe("overlayGlass", () => {
  it.each(cases)("keeps words readable over any wallpaper: $name", ({ colors, mode }) => {
    const { fill, muted } = overlayGlass(colors, mode);
    expect(fill).toBe(mode === "light" ? 74 : 76);
    expect(worstContrast(muted, colors, fill)).toBeGreaterThanOrEqual(4.5);
    expect(worstContrast(foregroundOn(colors.popover, mode), colors, fill)).toBeGreaterThanOrEqual(
      4.5,
    );
  });

  it("keeps a quiet color that already reads", () => {
    const colors = { ...midnight("light"), mutedForeground: "oklch(0.1 0 0)" };
    expect(overlayGlass(colors, "light").muted).toBe("oklch(0.1 0 0)");
  });

  it("fills more when a saved look's own words would not read", () => {
    const colors = { ...midnight("light"), popover: "oklch(0.6 0 0)" };
    const { fill, muted } = overlayGlass(colors, "light");
    expect(fill).toBeGreaterThan(74);
    expect(worstContrast(muted, colors, fill)).toBeGreaterThanOrEqual(4.5);
  });

  it("stays opaque on a color it cannot read", () => {
    const colors = { ...midnight("dark"), popover: "tomato" };
    expect(overlayGlass(colors, "dark")).toEqual({
      base: "popover",
      fill: 100,
      muted: colors.mutedForeground,
    });
  });

  it("takes the card, then the page, when the popover's words are not the page's", () => {
    const night = "oklch(0.2 0.02 260)";
    const flipped = { ...midnight("light"), popover: night };
    expect(overlayGlass(flipped, "light").base).toBe("card");
    expect(overlayGlass({ ...flipped, card: night }, "light").base).toBe("background");
    expect(overlayGlass(midnight("light"), "light").base).toBe("popover");
  });

  it("is what theme.css ships", () => {
    const css = readFileSync(new URL("../../src/styles/theme.css", import.meta.url), "utf8");
    for (const [mode, block] of [
      ["light", ":root"],
      ["dark", ".dark"],
    ] as const) {
      const vars = parseThemeBlock(css, block);
      const { base, fill, muted } = overlayGlass(midnight(mode), mode);
      expect(vars["--overlay-glass-base"]).toBe(`var(--${base})`);
      expect(vars["--overlay-glass-fill"]).toBe(`${fill}%`);
      expect(vars["--overlay-glass-muted"]).toBe(muted);
    }
  });
});

describe("foregroundOn", () => {
  it.each(cases)("picks the word that reads better: $name", ({ colors, mode }) => {
    for (const surface of [colors.background, colors.card, colors.popover, colors.primary]) {
      const [white, black] = ["oklch(1 0 0)", "oklch(0 0 0)"].map((word) =>
        contrastRatio(word, surface),
      ) as [number, number];
      expect(foregroundOn(surface, mode)).toBe(white >= black ? "oklch(1 0 0)" : "oklch(0 0 0)");
    }
  });

  it("falls back to the mode's word on a color it cannot read", () => {
    expect(foregroundOn("tomato", "dark")).toBe("oklch(1 0 0)");
    expect(foregroundOn("tomato", "light")).toBe("oklch(0 0 0)");
  });
});

it("themeColorCssVars names every color as theme.css does", () => {
  const css = readFileSync(new URL("../../src/styles/theme.css", import.meta.url), "utf8");
  expect(parseThemeBlock(css, ".dark")).toMatchObject(themeColorCssVars(midnight("dark")));
});

it("a material without blur fills the glass, whoever resolves it", () => {
  const fill = (material: Material, blur: "dynamic" | "none") =>
    resolveMaterial(material, blur, "dark")["--overlay-glass-fill"];
  expect(fill({ v: 1, preset: "paper" }, "dynamic")).toBe("100%");
  expect(fill({ v: 1, preset: "chalk" }, "dynamic")).toBe("100%");
  expect(fill({ v: 1, preset: "frosted" }, "none")).toBe("100%");
  expect(fill({ v: 1, preset: "frosted" }, "dynamic")).toBeUndefined();
});
