/** White words on a dark filled button, at every dial of the studio, alone and mixed. */
import { cleanup } from "@solidjs/testing-library";
import { afterEach, expect, it } from "vitest";
import { page } from "vitest/browser";
import { seededSequence } from "../../src/lib/seeded";
import {
  MATERIAL_RANGES,
  type Material,
  type MaterialPresetId,
  type MaterialTerms,
  THEME_PRESETS,
  type ThemePreset,
} from "../../src/tokens";
import { painted } from "../harness/contrast";
import {
  behind,
  FILLED,
  LONG,
  mount,
  PRESET_IDS,
  theme,
  under,
  weakest,
  weakInUse,
} from "../harness/filled-buttons";
import { pixels } from "../harness/pixels";

afterEach(() => {
  cleanup();
  document.documentElement.classList.remove("dark");
});

type Dials = Partial<MaterialTerms>;
const made = (preset: MaterialPresetId, dials: Dials): Material => ({ v: 1, preset, dials });
const YELLOW = "oklch(0.97 0.21 110)";
const WHITE = "oklch(1 0 0)";
const TURNS = [0, 45, 90, 135, 180, 225, 270];

const ALONE: Dials[] = [
  ...Object.entries(MATERIAL_RANGES).flatMap(([term, [low, high]]) =>
    [low, high].map((value): Dials => ({ [term]: value })),
  ),
  { washStyle: "flat" },
  { washStyle: "two-tone" },
  { rim: "top-bottom" },
  { rim: "around" },
  { glowAt: "inside", glow: 40 },
  { face: "raised" },
  { accent: YELLOW },
];
const TOGETHER: Dials[] = [
  { clarity: 25 },
  { clarity: 44 },
  ...[0.25, 0.5, 0.75, 1].flatMap((innerGlow) =>
    [0, 0.5].map((innerGlowHue): Dials => ({ innerGlow, innerGlowHue })),
  ),
  ...TURNS.map((lightFrom): Dials => ({ sheen: 2, lightFrom })),
  { inset: 0, tint: 1.72, sheen: 1.68, washAngle: 270 },
  { inset: 0, sheen: 2, lightFrom: 225, innerGlow: 1, innerGlowHue: 0 },
  { inset: 0, sheen: 2, lightFrom: 225, innerGlow: 1, innerGlowHue: 0, tint: 2 },
  { inset: 1, edge: 2, lightFrom: 0, innerGlow: 1, innerGlowHue: 0, clarity: 0 },
  { tint: 1.14, sheen: 0, inset: 0 },
  { face: "raised", accent: WHITE },
  { face: "raised", accent: YELLOW, innerGlow: 1, innerGlowHue: 0, sheen: 2 },
];

function mixes(seed: number, count: number): Material[] {
  const roll = seededSequence(seed);
  const pick = <T,>(...from: [T, ...T[]]): T => from[Math.floor(roll() * from.length)] ?? from[0];
  return Array.from({ length: count }, () => {
    const numbers = Object.entries(MATERIAL_RANGES)
      .filter(() => roll() < 0.5)
      .map(([term, [low, high]]) => {
        const share = pick(0, 1, roll(), roll());
        return [term, Math.round((low + share * (high - low)) * 100) / 100];
      });
    return made(pick<MaterialPresetId>("frosted", "frost", "paper", "neon", "chalk"), {
      ...Object.fromEntries(numbers),
      ...(roll() < 0.8 && { ink: 0 }),
      washStyle: pick("flat", "fade", "two-tone"),
      glowAt: pick("inside", "outside"),
      rim: pick("top", "top-bottom", "around"),
      face: pick("flat", "flat", "flat", "raised"),
      accent: pick("theme", "theme", YELLOW, WHITE, "oklch(0.452 0.313 264.05)"),
    });
  });
}

async function readsIn(id: string, materials: Material[], wall: string): Promise<string[]> {
  const sheet = mount(theme(id), "dark", materials, wall, LONG, ["sm", "xl"]);
  await page.viewport(1900, 800);
  const read = await weakest(sheet);
  expect(read.size).toBe(materials.length * 2 * FILLED.length * 2);
  return under(read);
}

/* A sheet of every dial at once is most of a slow runner's time for one test. */
const PART = 8;
const inParts = (dials: Dials[]) =>
  PRESET_IDS.flatMap((preset) =>
    Array.from({ length: Math.ceil(dials.length / PART) }, (_, i) => ({
      preset,
      part: i + 1,
      materials: dials.slice(i * PART, (i + 1) * PART).map((some) => made(preset, some)),
    })),
  );

/* The lightest dark card, over the wallpaper that shines through it the most. */
it.each(inParts(ALONE))(
  "a filled button reads at both ends of every dial, in $preset, part $part",
  async ({ materials }) => {
    expect(await readsIn("chalkboard", materials, "white")).toEqual([]);
  },
);

it.each(inParts(TOGETHER))(
  "a filled button reads with its lights combined, in $preset, part $part",
  async ({ materials }) => {
    expect(await readsIn("chalkboard", materials, "white")).toEqual([]);
    cleanup();
    expect(await readsIn("midnight-glass", materials, "black")).toEqual([]);
  },
);

it.each(THEME_PRESETS.map(({ id }, i): [string, number] => [id, 1000 + i]))(
  "a filled button reads in any mix of dials, under dark %s, seed %i",
  async (id, seed) => {
    expect(await readsIn(id, mixes(seed, 20), seed % 2 ? "white" : "black")).toEqual([]);
  },
);

/* One button a test: each state is a screenshot of its own. */
const HARDEST: Material[] = [
  made("frosted", { innerGlow: 1, innerGlowHue: 0 }),
  made("frosted", { sheen: 2, lightFrom: 225 }),
  made("frosted", { tint: 1.72, sheen: 1.68, washAngle: 270, innerGlow: 1, innerGlowHue: 0 }),
  made("frost", { inset: 0 }),
  made("neon", { innerGlow: 1, innerGlowHue: 0.5, edge: 2 }),
  made("paper", { face: "raised", accent: YELLOW }),
];
it.each(
  HARDEST.map((material): [string, Material] => [
    `${material.preset} ${JSON.stringify(material.dials)}`,
    material,
  ]),
)("a filled button reads under the pointer, pressed and in focus, in %s", async (_, material) => {
  await page.viewport(1900, 400);
  const sheet = mount(theme("chalkboard"), "dark", [material], "white", LONG, ["sm"]);
  expect(await weakInUse(sheet)).toEqual([]);
});

/** The most any pixel behind the words moves from one material to the other, on the button it moves least. */
async function leastMove(from: Dials, to: Dials): Promise<number> {
  await page.viewport(1900, 800);
  const sheet = mount(theme("midnight-glass"), "dark", [
    made("frosted", from),
    made("frosted", to),
  ]);
  const grounds = [...(await behind(sheet)).values()];
  const half = grounds.length / 2;
  const moves = grounds.slice(0, half).map((some, i) => {
    let most = 0;
    for (const [at, value] of some.entries()) {
      most = Math.max(most, Math.abs(value - (grounds[half + i]?.[at] ?? value)));
    }
    return most;
  });
  expect(moves).toHaveLength(2 * FILLED.length);
  return Math.min(...moves);
}

it.each<[string, Dials, Dials]>([
  ["tint", { tint: 0.3 }, { tint: 1 }],
  ["inner glow", { innerGlow: 0 }, { innerGlow: 1 }],
  ["white inner glow", { innerGlowHue: 0, innerGlow: 0 }, { innerGlowHue: 0, innerGlow: 1 }],
  ["sheen", { sheen: 0 }, { sheen: 2 }],
])("a creator's %s still shows on every filled button", async (_, from, to) => {
  expect(await leastMove(from, to)).toBeGreaterThan(8);
});

const RAISED: Dials[] = [{ face: "raised" }, { face: "raised", accent: YELLOW }];
const raisedInLight = (preset: ThemePreset) => {
  const materials = RAISED.map((dials) => made("frosted", dials));
  return mount(preset, "light", materials, "var(--background)", LONG, ["sm"]);
};

it.each(THEME_PRESETS)("a raised button's words read, under light $id", async (preset) => {
  await page.viewport(1900, 800);
  expect(under(await weakest(raisedInLight(preset)))).toEqual([]);
});

/** How much light a pixel's channels carry. */
const light = (pixel: [number, number, number]) => pixel.map((value) => (value / 255) ** 2.2);

it.each(THEME_PRESETS)("a raised button wears its own colour, under light $id", async (preset) => {
  await page.viewport(1900, 800);
  const sheet = raisedInLight(preset);
  const at = await pixels(sheet);
  const { destructive, accent } = preset.colors.light;
  for (const [variant, token] of Object.entries({ destructive, secondary: accent })) {
    const own = light(painted(token));
    const buttons = sheet.querySelectorAll<HTMLElement>(`[data-case*=" ${variant} "]`);
    expect(buttons).toHaveLength(RAISED.length * 2);
    for (const button of buttons) {
      const box = button.getBoundingClientRect();
      // The strong end of the gradient, inside the rounded corner.
      const drawn = light(at(box.right - 6, box.top + box.height / 2));
      const dimmed = Math.max(...drawn) / Math.max(...own);
      const off = Math.max(...drawn.map((value, i) => Math.abs(value - dimmed * (own[i] ?? 0))));
      expect(off, `${button.dataset.case} in its own hue`).toBeLessThan(0.05);
      expect(dimmed, `${button.dataset.case} no darker than its words need`).toBeGreaterThan(0.5);
    }
  }
});
