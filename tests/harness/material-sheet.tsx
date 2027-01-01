/** The same parts on a card in every material, under any theme, and the contrast of their edges. */
import { render } from "@solidjs/testing-library";
import type { JSX } from "@solidjs/web";
import { For } from "solid-js";
import { page } from "vitest/browser";
import { HomeLook } from "../../dev/harness/HomeLook";
import { CARD_SURFACE } from "../../src";
import { type Material, resolveMaterial, type ThemePreset } from "../../src/tokens";
import { contrast } from "./contrast";
import { type Mode, PRESET_IDS } from "./filled-buttons";
import { settle } from "./mount";

export const EDGE = 3;
export const MATERIALS: Material[] = [
  ...PRESET_IDS.map((preset): Material => ({ v: 1, preset })),
  { v: 1, preset: "frosted", dials: { face: "raised" } },
];
export const nameOf = (material: Material) => (material.dials ? "raised" : material.preset);

export async function materialSheet(
  theme: string | ThemePreset,
  mode: Mode,
  draw: () => JSX.Element,
  surface = CARD_SURFACE,
): Promise<HTMLElement> {
  document.documentElement.classList.toggle("dark", mode === "dark");
  await page.viewport(1200, 900);
  const view = render(() => (
    <HomeLook theme={theme}>
      <div data-testid="sheet" class="bg-background grid grid-cols-3 gap-3 p-3">
        <For each={MATERIALS}>
          {(material) => (
            <div
              data-material={nameOf(material)}
              class={`flex flex-col gap-4 p-4 ${surface}`}
              style={resolveMaterial(material, "dynamic", mode)}
            >
              {draw()}
            </div>
          )}
        </For>
      </div>
    </HomeLook>
  ));
  await settle();
  return view.getByTestId("sheet");
}

/** The strongest contrast the right edge of a part has with what is beside it. */
export function edgeContrast(
  at: (x: number, y: number) => [number, number, number],
  part: Element,
): number {
  const box = part.getBoundingClientRect();
  const middle = box.top + box.height / 2;
  const beside = at(box.right + 3, middle);
  return Math.max(...[-3, -2, -1, 0, 1].map((dx) => contrast(at(box.right + dx, middle), beside)));
}
