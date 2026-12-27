/** Words on a filled button, against the pixels its fill paints, in every material. */
import { cleanup, render } from "@solidjs/testing-library";
import { For } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { CARD_SURFACE } from "../../src";
import { Button } from "../../src/solid";
import {
  getPreset,
  type Material,
  MATERIAL_PRESETS,
  type MaterialPresetId,
  resolveMaterial,
  THEME_PRESETS,
  type ThemePreset,
} from "../../src/tokens";
import { contrast, painted } from "../harness/contrast";

afterEach(() => {
  cleanup();
  document.documentElement.classList.remove("dark");
});

type Mode = "dark" | "light";
const AA = 4.5;
const FILLED = ["default", "destructive", "secondary"] as const;
const GLASS: Material = { v: 1, preset: "frosted" };
/* A creator's own Glass, one step of the tint dial under full. */
const NEARLY_FULL: Material = { v: 1, preset: "frosted", dials: { tint: 0.99 } };
const isId = (id: string): id is MaterialPresetId => Object.hasOwn(MATERIAL_PRESETS, id);
const DIMMED = Object.keys(MATERIAL_PRESETS)
  .filter(isId)
  .filter((id) => id !== GLASS.preset)
  .map((preset): Material => ({ v: 1, preset }));

function theme(id: string): ThemePreset {
  const found = getPreset(id);
  if (!found) throw new Error(`no theme ${id}`);
  return found;
}

const dialled = ({ dials }: Material) =>
  Object.entries(dials ?? {})
    .map(([term, value]) => ` ${term} ${value}`)
    .join("");

function mount(
  preset: ThemePreset,
  mode: Mode,
  materials: Material[],
  wall = "var(--background)",
  words = "Install widget",
): HTMLElement {
  document.documentElement.classList.toggle("dark", mode === "dark");
  const vars = Object.fromEntries(
    Object.entries(preset.colors[mode]).map(([name, value]) => [
      `--${name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`,
      String(value),
    ]),
  );
  render(() => (
    <div data-sheet="" class="flex flex-col gap-3 p-3" style={{ ...vars, background: wall }}>
      <For each={materials}>
        {(material) => (
          <div style={resolveMaterial(material, "dynamic", mode)}>
            <For each={["page", "card"]}>
              {(on) => (
                <div class={`flex gap-3 p-3 ${on === "card" ? CARD_SURFACE : ""}`}>
                  <For each={FILLED}>
                    {(variant) => (
                      <Button
                        variant={variant}
                        data-case={`${preset.id} ${mode}, ${material.preset}${dialled(material)} ${variant} on a ${on}`}
                      >
                        <span class="invisible">{words}</span>
                      </Button>
                    )}
                  </For>
                </div>
              )}
            </For>
          </div>
        )}
      </For>
    </div>
  ));
  const sheet = document.querySelector<HTMLElement>("[data-sheet]");
  if (!sheet) throw new Error("no sheet");
  return sheet;
}

/** The pixels behind each button's words. */
async function behind(sheet: HTMLElement): Promise<Map<HTMLElement, Uint8ClampedArray>> {
  const shot = new Image();
  shot.src = `data:image/png;base64,${await page.screenshot({ element: sheet, save: false })}`;
  await shot.decode();
  const canvas = document.createElement("canvas");
  canvas.width = shot.width;
  canvas.height = shot.height;
  const pen = canvas.getContext("2d");
  if (!pen) throw new Error("no 2d canvas");
  pen.drawImage(shot, 0, 0);
  const frame = sheet.getBoundingClientRect();
  const scale = shot.width / frame.width;
  const read = new Map<HTMLElement, Uint8ClampedArray>();
  for (const button of sheet.querySelectorAll<HTMLElement>("[data-case]")) {
    const words = button.querySelector("span")?.getBoundingClientRect() ?? new DOMRect();
    const { data } = pen.getImageData(
      Math.round((words.left - frame.left) * scale),
      Math.round((words.top - frame.top) * scale),
      Math.round(words.width * scale),
      Math.round(words.height * scale),
    );
    read.set(button, data);
  }
  return read;
}

/** The weakest contrast of each button's words against the pixels behind them. */
async function weakest(sheet: HTMLElement): Promise<Map<string, number>> {
  const read = new Map<string, number>();
  for (const [button, data] of await behind(sheet)) {
    const ink = painted(getComputedStyle(button).color);
    let low = Number.POSITIVE_INFINITY;
    for (let i = 0; i < data.length; i += 4) {
      low = Math.min(low, contrast(ink, [data[i] ?? 0, data[i + 1] ?? 0, data[i + 2] ?? 0]));
    }
    read.set(button.dataset.case ?? "", low);
  }
  return read;
}

const under = (read: Map<string, number>) =>
  [...read]
    .filter(([, ratio]) => ratio < AA)
    .map(([name, ratio]) => `${name}: ${ratio.toFixed(2)}`);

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

const moved = () => Promise.all(document.getAnimations().map((a) => a.finished));

/** What falls short under the pointer, pressed or in focus. */
async function weakInUse(sheet: HTMLElement): Promise<string[]> {
  const weak: string[] = [];
  for (const button of sheet.querySelectorAll<HTMLElement>("[data-case]")) {
    const name = button.dataset.case ?? "";
    const box = button.getBoundingClientRect();
    const at = [box.x + box.width / 2, box.y + box.height / 2] as const;
    const check = async (state: string) => {
      await moved();
      const ratio = (await weakest(sheet)).get(name) ?? 0;
      if (ratio < AA) weak.push(`${name}, ${state}: ${ratio.toFixed(2)}`);
    };
    await commands.mouse("move", ...at);
    expect(button.matches(":hover")).toBe(true);
    await check("hover");
    await commands.mouse("down", ...at);
    expect(button.matches(":active")).toBe(true);
    await check("pressed");
    await commands.mouse("up", ...at);
    await commands.mouse("move", 1, 1);
    await userEvent.keyboard("{Shift}");
    button.focus();
    expect(button.matches(":focus-visible")).toBe(true);
    await check("focus");
  }
  return weak;
}

describe.each(["white", "black"])("a filled button's words over a %s wallpaper", (wall) => {
  it.each(THEME_PRESETS.map((preset) => preset.id))(
    "read in every material, under dark %s",
    async (id) => {
      const read = await weakest(mount(theme(id), "dark", [GLASS, ...DIMMED], wall));
      expect(read.size).toBe((DIMMED.length + 1) * 2 * FILLED.length);
      expect(under(read)).toEqual([]);
    },
  );

  it.each(THEME_PRESETS.map((preset) => preset.id))(
    "read in Glass under the pointer, pressed and in focus, under dark %s",
    async (id) => {
      const sheet = mount(theme(id), "dark", [GLASS], wall);
      expect(await weakInUse(sheet)).toEqual([]);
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
const MADE = Object.keys(MATERIAL_PRESETS)
  .filter(isId)
  .flatMap((preset) => TINTED.map((dials): Material => ({ v: 1, preset, dials })));
const HARD = {
  yellow: "oklch(0.97 0.21 110)",
  white: "oklch(1 0 0)",
  "pure blue": "oklch(0.452 0.313 264.05)",
  "pure green": "oklch(0.866 0.295 142.5)",
};
/* The longest words a button carries start nearest the strong end of the wash. */
const LONG = "Allow what this widget asks for";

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

describe.each(["white", "black"])("a creator's filled button over a %s wallpaper", (wall) => {
  it.each(WORN)("reads at every tint and wash, under dark %s", async (_, preset) => {
    await page.viewport(1000, 5200);
    const read = await weakest(mount(preset, "dark", MADE, wall, LONG));
    expect(read.size).toBe(MADE.length * 2 * FILLED.length);
    expect(under(read)).toEqual([]);
  });

  it.each(WORN)(
    "reads under the pointer, pressed and in focus at full flat tint, under dark %s",
    async (_, preset) => {
      const full: Material = { v: 1, preset: "frosted", dials: { tint: 2, washStyle: "flat" } };
      expect(await weakInUse(mount(preset, "dark", [full], wall, LONG))).toEqual([]);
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
