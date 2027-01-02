/** The letters of a label that wraps to two lines, on the one button size that lets it. */
import { cleanup, render } from "@solidjs/testing-library";
import { For } from "solid-js";
import { afterEach, expect, it } from "vitest";
import { commands, page } from "vitest/browser";
import { CARD_SURFACE } from "../../src";
import { Button } from "../../src/solid";
import { resolveMaterial, THEME_PRESETS, type ThemePreset } from "../../src/tokens";
import { contrast, painted } from "../harness/contrast";
import {
  behind,
  EDGES,
  FILLED,
  LONG,
  moved,
  PRESET_IDS,
  themeVars,
  under,
} from "../harness/filled-buttons";

afterEach(() => {
  cleanup();
  document.documentElement.classList.remove("dark");
});

function mountWrapped(preset: ThemePreset): HTMLElement {
  document.documentElement.classList.add("dark");
  render(() => (
    <div
      data-sheet=""
      class="bg-background flex flex-col gap-10 p-6"
      style={themeVars(preset, "dark")}
    >
      <For each={PRESET_IDS}>
        {(material) => (
          <div
            data-row=""
            class={`flex w-fit gap-6 ${CARD_SURFACE}`}
            style={resolveMaterial({ v: 1, preset: material }, "dynamic", "dark")}
          >
            <For each={[...FILLED]}>
              {(variant) => (
                <div class="w-56">
                  <Button variant={variant} size="xl" data-case={`${material} ${variant}`}>
                    <span>{LONG}</span>
                  </Button>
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

/** The weakest contrast under the pixels the letters cover, by button. */
async function underLetters(sheet: HTMLElement): Promise<Map<string, number>> {
  await moved();
  const written = await behind(sheet);
  const words = [...sheet.querySelectorAll<HTMLElement>("[data-case] span")];
  for (const word of words) word.classList.add("invisible");
  const bare = await behind(sheet);
  for (const word of words) word.classList.remove("invisible");
  const low = new Map<string, number>();
  for (const [button, ground] of bare) {
    const over = written.get(button) ?? ground;
    const ink = painted(getComputedStyle(button).color);
    let least = Number.POSITIVE_INFINITY;
    for (let at = 0; at < ground.length; at += 4) {
      const [r = 0, g = 0, b = 0] = ground.subarray(at, at + 3);
      if (Math.abs((over[at + 1] ?? g) - g) > 8) least = Math.min(least, contrast(ink, [r, g, b]));
    }
    low.set(button.dataset.case ?? "", least);
  }
  return low;
}

it.each(THEME_PRESETS)(
  "a label on two lines reads at rest, and under the pointer at the edges, in dark $id",
  async (preset) => {
    await page.viewport(1000, 760);
    const sheet = mountWrapped(preset);
    const hovered = EDGES.includes(preset.id);
    await commands.mouse("move", 1, 1);
    const read = [...(await underLetters(sheet))].map(([name, low]): [string, number] => [
      `${name} at rest`,
      low,
    ]);
    // Glass keeps the least to spare, and a hover brings its light up.
    for (const button of sheet.querySelectorAll<HTMLElement>('[data-case^="frosted "]')) {
      const box = button.getBoundingClientRect();
      expect(box.height, "two lines").toBeGreaterThan(70);
      if (!hovered) continue;
      await commands.mouse("move", box.x + box.width / 2, box.y + box.height / 2);
      const name = button.dataset.case ?? "";
      const row = button.closest<HTMLElement>("[data-row]") ?? sheet;
      read.push([`${name} under the pointer`, (await underLetters(row)).get(name) ?? 0]);
    }
    expect(read).toHaveLength((PRESET_IDS.length + (hovered ? 1 : 0)) * FILLED.length);
    expect(
      read.every(([, low]) => Number.isFinite(low)),
      "every label was drawn",
    ).toBe(true);
    expect(under(new Map(read))).toEqual([]);
  },
);
