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

function mount(
  preset: ThemePreset,
  mode: Mode,
  materials: Material[],
  wall = "var(--background)",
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
                        data-case={`${preset.id} ${mode}, ${material.preset} ${variant} on a ${on}`}
                      >
                        <span class="invisible">Install widget</span>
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

/** The weakest contrast of each button's words against the pixels behind them. */
async function weakest(sheet: HTMLElement): Promise<Map<string, number>> {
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
  const read = new Map<string, number>();
  for (const button of sheet.querySelectorAll<HTMLElement>("[data-case]")) {
    const words = button.querySelector("span")?.getBoundingClientRect() ?? new DOMRect();
    const ink = painted(getComputedStyle(button).color);
    const { data } = pen.getImageData(
      Math.round((words.left - frame.left) * scale),
      Math.round((words.top - frame.top) * scale),
      Math.round(words.width * scale),
      Math.round(words.height * scale),
    );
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
      expect(weak).toEqual([]);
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
