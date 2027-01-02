/** Words on a filled button, against the pixels its fill paints, in every material. */
import { cleanup } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { type Material, THEME_PRESETS, type ThemePreset } from "../../src/tokens";
import {
  AA,
  behind,
  EDGES,
  FILLED,
  GROUNDS,
  LONG,
  mount,
  moved,
  PRESET_IDS,
  theme,
  under,
  weakest,
  weakInUse,
} from "../harness/filled-buttons";

afterEach(() => {
  cleanup();
  document.documentElement.classList.remove("dark");
});

const GLASS: Material = { v: 1, preset: "frosted" };
/* A creator's own Glass, one step of the tint dial under full. */
const NEARLY_FULL: Material = { v: 1, preset: "frosted", dials: { tint: 0.99 } };
const DIMMED = PRESET_IDS.filter((id) => id !== GLASS.preset).map((preset): Material => ({
  v: 1,
  preset,
}));

describe.each(["dark", "light"] as const)("a filled button's words in a %s theme", (mode) => {
  it.each(THEME_PRESETS.map((preset) => preset.id))(
    "read in every material that dims its tint, under %s",
    async (id) => {
      const read = await weakest(mount(theme(id), mode, DIMMED));
      expect(read.size).toBe(DIMMED.length * 2 * FILLED.length);
      expect(under(read)).toEqual([]);
    },
  );

  it.each(THEME_PRESETS.map((preset) => preset.id))(
    "read in a material whose tint is just under full, under %s",
    async (id) => {
      const read = await weakest(mount(theme(id), mode, [NEARLY_FULL]));
      expect(read.size).toBe(2 * FILLED.length);
      expect(under(read)).toEqual([]);
    },
  );

  it.each(THEME_PRESETS.map((preset) => preset.id))("read in Glass, under %s", async (id) => {
    const read = await weakest(mount(theme(id), mode, [GLASS]));
    expect(read.size).toBe(2 * FILLED.length);
    expect(under(read)).toEqual([]);
  });
});

describe.each(["white", "black"])("a filled button's words over a %s wallpaper", (wall) => {
  it.each(THEME_PRESETS.map((preset) => preset.id))(
    "read in every material, under dark %s",
    async (id) => {
      const read = await weakest(mount(theme(id), "dark", [GLASS, ...DIMMED], wall));
      expect(read.size).toBe((DIMMED.length + 1) * 2 * FILLED.length);
      expect(under(read)).toEqual([]);
    },
  );

  it.each(EDGES.flatMap((id) => GROUNDS.map((on) => ({ id, on }))))(
    "read in Glass under the pointer, pressed and in focus, on a $on, under dark $id",
    async ({ id, on }) => {
      const sheet = mount(theme(id), "dark", [GLASS], wall);
      expect(await weakInUse(sheet, on)).toEqual([]);
    },
  );
});

it("a dimmed button under the pointer still reads, on the lightest accent", async () => {
  const sheet = mount(theme("chalkboard"), "dark", DIMMED);
  const buttons = sheet.querySelectorAll<HTMLElement>('[data-case$="default on a page"]');
  expect(buttons).toHaveLength(DIMMED.length);
  for (const button of buttons) {
    await userEvent.hover(button);
    await moved();
    const name = button.dataset.case ?? "";
    expect((await weakest(sheet)).get(name), name).toBeGreaterThanOrEqual(AA);
  }
});

/* Each end of what the studio's tint and wash offer, and a step between them. */
const TINTED: NonNullable<Material["dials"]>[] = [
  { tint: 0 },
  { washStyle: "flat" },
  { tint: 1.5 },
  { tint: 2 },
  { tint: 2, washAngle: 315 },
  { tint: 2, washStyle: "flat" },
  { tint: 2, washStyle: "two-tone" },
];
const MADE = PRESET_IDS.flatMap((preset) =>
  TINTED.map((dials): Material => ({ v: 1, preset, dials })),
);
const HARD = {
  yellow: "oklch(0.97 0.21 110)",
  white: "oklch(1 0 0)",
  "pure blue": "oklch(0.452 0.313 264.05)",
  "pure green": "oklch(0.866 0.295 142.5)",
};

/** The theme with the two colours its buttons wear replaced by one. */
function wearing(id: string, accent: string): ThemePreset {
  const { colors, ...preset } = theme(id);
  const dark = { ...colors.dark, primary: accent, accent };
  return { ...preset, colors: { ...colors, dark } };
}
const WORN: [string, ThemePreset][] = [
  ...THEME_PRESETS.map((preset): [string, ThemePreset] => [preset.id, preset]),
  ...["midnight-glass", "chalkboard"].flatMap((id) =>
    Object.entries(HARD).map(([name, accent]): [string, ThemePreset] => [
      `${id} in ${name}`,
      wearing(id, accent),
    ]),
  ),
];

const WORN_AT_EDGES = WORN.filter(([, preset]) => EDGES.includes(preset.id));

describe.each(["white", "black"])("a creator's filled button over a %s wallpaper", (wall) => {
  it.each(WORN)("reads at every tint and wash, under dark %s", async (_, preset) => {
    await page.viewport(1000, 5200);
    const read = await weakest(mount(preset, "dark", MADE, wall, LONG));
    expect(read.size).toBe(MADE.length * 2 * FILLED.length);
    expect(under(read)).toEqual([]);
  });

  it.each(WORN_AT_EDGES.flatMap(([name, preset]) => GROUNDS.map((on) => ({ name, preset, on }))))(
    "reads under the pointer, pressed and in focus at full flat tint, on a $on, under dark $name",
    async ({ preset, on }) => {
      const full: Material = { v: 1, preset: "frosted", dials: { tint: 2, washStyle: "flat" } };
      expect(await weakInUse(mount(preset, "dark", [full], wall, LONG), on)).toEqual([]);
    },
  );
});

it.each(THEME_PRESETS)(
  "tint past one still shows on every button, under dark $id",
  async (preset) => {
    const [one, two] = [1, 2].map((tint): Material => ({
      v: 1,
      preset: "frosted",
      dials: { tint },
    }));
    if (!one || !two) throw new Error("no materials");
    const pixels = [...(await behind(mount(preset, "dark", [one, two]))).values()];
    const mean = (data: Uint8ClampedArray) =>
      [0, 1, 2].map((c) => {
        let sum = 0;
        for (let i = c; i < data.length; i += 4) sum += data[i] ?? 0;
        return (sum * 4) / data.length;
      });
    const half = pixels.length / 2;
    const moves = pixels.slice(0, half).map((some, i) => {
      const full = mean(pixels[half + i] ?? some);
      return Math.max(...mean(some).map((c, k) => Math.abs(c - (full[k] ?? 0))));
    });
    expect(moves).toHaveLength(2 * FILLED.length);
    expect(Math.min(...moves)).toBeGreaterThan(12);
  },
);
