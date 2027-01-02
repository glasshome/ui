/** Filled buttons drawn in any theme and material, and the pixels behind their words. */
import { render } from "@solidjs/testing-library";
import { For } from "solid-js";
import { commands, page, userEvent } from "vitest/browser";
import { CARD_SURFACE } from "../../src";
import type { ButtonSize } from "../../src/lib/button-variants";
import { Button } from "../../src/solid";
import {
  getPreset,
  type Material,
  MATERIAL_PRESETS,
  type MaterialPresetId,
  resolveMaterial,
  THEME_PRESETS,
  themeColorCssVars,
  type ThemePreset,
} from "../../src/tokens";
import { contrast, painted } from "./contrast";

export type Mode = "dark" | "light";
export const AA = 4.5;
export const FILLED = ["default", "destructive", "secondary"] as const;
const isId = (id: string): id is MaterialPresetId => Object.hasOwn(MATERIAL_PRESETS, id);
export const GROUNDS = ["page", "card"] as const;
type Ground = (typeof GROUNDS)[number];
export const PRESET_IDS = Object.keys(MATERIAL_PRESETS).filter(isId);
/* The longest words a button carries start nearest the strong end of the wash. */
export const LONG = "Allow what this widget asks for";

export function theme(id: string): ThemePreset {
  const found = getPreset(id);
  if (!found) throw new Error(`no theme ${id}`);
  return found;
}

const cardLight = ({ colors }: ThemePreset) => contrast(painted(colors.dark.card), [0, 0, 0]);
const byCard = THEME_PRESETS.toSorted((a, b) => cardLight(a) - cardLight(b));
/** The themes with the darkest and the lightest dark card: each state a button is used in is tried under these two. */
export const EDGES = [byCard[0]?.id, byCard.at(-1)?.id].filter((id) => id !== undefined);

export const themeVars = (preset: ThemePreset, mode: Mode) =>
  themeColorCssVars(preset.colors[mode]);

const dialled = ({ dials }: Material) =>
  Object.entries(dials ?? {})
    .map(([term, value]) => ` ${term} ${value}`)
    .join("");

export function mount(
  preset: ThemePreset,
  mode: Mode,
  materials: Material[],
  wall = "var(--background)",
  words = "Install widget",
  sizes: ButtonSize[] = ["md"],
): HTMLElement {
  document.documentElement.classList.toggle("dark", mode === "dark");
  render(() => (
    <div
      data-sheet=""
      class="flex flex-col gap-3 p-3"
      style={{ ...themeVars(preset, mode), background: wall }}
    >
      <For each={materials}>
        {(material) => (
          <div
            class="flex flex-col gap-12 pb-12"
            style={resolveMaterial(material, "dynamic", mode)}
          >
            <For each={GROUNDS}>
              {(on) => (
                <div class={`flex gap-3 p-3 ${on === "card" ? CARD_SURFACE : ""}`}>
                  <For each={FILLED.flatMap((variant) => sizes.map((size) => ({ variant, size })))}>
                    {({ variant, size }) => (
                      <Button
                        variant={variant}
                        size={size}
                        data-case={`${preset.id} ${mode}, ${material.preset}${dialled(material)} ${variant}${size === "md" ? "" : ` ${size}`} on a ${on}`}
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
export async function behind(sheet: HTMLElement): Promise<Map<HTMLElement, Uint8ClampedArray>> {
  // The page paints no further than its window, so a longer sheet needs a taller one.
  const end = Math.ceil(sheet.getBoundingClientRect().bottom);
  if (end > innerHeight) await page.viewport(innerWidth, end);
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
export async function weakest(sheet: HTMLElement): Promise<Map<string, number>> {
  const read = new Map<string, number>();
  for (const [button, data] of await behind(sheet)) {
    const ink = painted(getComputedStyle(button).color);
    const colors = new Set(new Uint32Array(data.buffer));
    let low = Number.POSITIVE_INFINITY;
    for (const rgba of colors) {
      low = Math.min(low, contrast(ink, [rgba & 255, (rgba >> 8) & 255, (rgba >> 16) & 255]));
    }
    read.set(button.dataset.case ?? "", low);
  }
  return read;
}

export const under = (read: Map<string, number>) =>
  [...read]
    .filter(([, ratio]) => ratio < AA)
    .map(([name, ratio]) => `${name}: ${ratio.toFixed(2)}`);

/** Once the buttons have come to rest. */
export const moved = () => Promise.all(document.getAnimations().map((a) => a.finished));

/** What falls short under the pointer, pressed or in focus, on the page, on a card or on both. */
export async function weakInUse(sheet: HTMLElement, on?: Ground): Promise<string[]> {
  const weak: string[] = [];
  const buttons = sheet.querySelectorAll<HTMLElement>(on ? `[data-case$=" ${on}"]` : "[data-case]");
  if (buttons.length === 0) throw new Error("no button to try");
  for (const button of buttons) {
    const name = button.dataset.case ?? "";
    const box = button.getBoundingClientRect();
    const at = [box.x + box.width / 2, box.y + box.height / 2] as const;
    // Its own row: a picture of the whole sheet for each state is most of the cost.
    const row = button.parentElement ?? sheet;
    const check = async (state: string) => {
      await moved();
      const ratio = (await weakest(row)).get(name) ?? 0;
      if (ratio < AA) weak.push(`${name}, ${state}: ${ratio.toFixed(2)}`);
    };
    await commands.mouse("move", ...at);
    if (!button.matches(":hover")) throw new Error(`${name} is not under the pointer`);
    await check("hover");
    await commands.mouse("down", ...at);
    if (!button.matches(":active")) throw new Error(`${name} is not pressed`);
    await check("pressed");
    await commands.mouse("up", ...at);
    await commands.mouse("move", 1, 1);
    await userEvent.keyboard("{Shift}");
    button.focus();
    if (!button.matches(":focus-visible")) throw new Error(`${name} shows no focus`);
    await check("focus");
  }
  return weak;
}
