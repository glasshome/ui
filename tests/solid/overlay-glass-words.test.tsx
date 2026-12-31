/** Quiet words on a glass panel, over the worst wallpapers, in every material. */
import { cleanup, render } from "@solidjs/testing-library";
import { For } from "solid-js";
import { page } from "vitest/browser";
import { afterEach, expect, it } from "vitest";
import { HomeLook } from "../../dev/harness/HomeLook";
import { OVERLAY_SURFACE_GLASS } from "../../src/lib/overlay-classes";
import { resolveMaterial } from "../../src/tokens";
import { contrast, painted } from "../harness/contrast";
import { AA } from "../harness/filled-buttons";
import { MATERIALS, nameOf } from "../harness/material-sheet";
import { settle } from "../harness/mount";
import { pixels } from "../harness/pixels";

afterEach(() => {
  cleanup();
  document.documentElement.classList.remove("dark");
});

/** Where a panel's first words can stand. */
const INSET = 12;

it.each(
  (["light", "dark"] as const).flatMap((mode) =>
    (["white", "black"] as const).map((wall) => ({ mode, wall })),
  ),
)("read on a $mode theme's glass over a $wall wallpaper", async ({ mode, wall }) => {
  document.documentElement.classList.toggle("dark", mode === "dark");
  await page.viewport(1200, 900);
  const view = render(() => (
    <HomeLook>
      <div data-testid="sheet" class="grid grid-cols-3 gap-6 p-6" style={{ background: wall }}>
        <For each={MATERIALS}>
          {(material) => (
            <div style={resolveMaterial(material, "dynamic", mode)}>
              <div data-panel={nameOf(material)} class={`h-64 rounded-xl ${OVERLAY_SURFACE_GLASS}`}>
                <span class="text-muted-foreground" />
              </div>
            </div>
          )}
        </For>
      </div>
    </HomeLook>
  ));
  await settle();
  const at = await pixels(view.getByTestId("sheet"));
  const weak: string[] = [];
  const panels = view.container.querySelectorAll<HTMLElement>("[data-panel]");
  expect(panels).toHaveLength(MATERIALS.length);
  for (const panel of panels) {
    const words = panel.querySelector("span");
    if (!words) throw new Error("no words");
    const quiet = painted(getComputedStyle(words).color);
    const box = panel.getBoundingClientRect();
    let least = Number.POSITIVE_INFINITY;
    for (let y = box.top + INSET; y <= box.bottom - INSET; y += 4) {
      for (const x of [box.left + INSET, box.left + box.width / 2, box.right - INSET]) {
        least = Math.min(least, contrast(quiet, at(x, y)));
      }
    }
    // An 8-bit pixel rounds a solved 4.5 a hair either way.
    if (least < AA - 0.05) weak.push(`${panel.dataset.panel} ${least.toFixed(2)}`);
  }
  expect(weak).toEqual([]);
});
