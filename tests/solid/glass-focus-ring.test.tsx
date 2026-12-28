/** A glass control in focus from the keyboard stands in a ring, and a press from the mouse draws none. */
import { cleanup } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { moved } from "../harness/filled-buttons";
import {
  BUTTONS,
  CONTROLS,
  MATERIALS,
  mountControls,
  ringedSides,
  shadows,
} from "../harness/focus-ring";
import { pixels } from "../harness/pixels";

afterEach(() => {
  cleanup();
  document.documentElement.classList.remove("dark");
});

/** What holds every control, so one picture of it is the before of them all. */
function sheetOf(controls: { cell: HTMLElement }[]): HTMLElement {
  const sheet = controls[0]?.cell.parentElement;
  if (!sheet) throw new Error("no sheet");
  return sheet;
}

const ALL = ["top", "bottom", "left", "right"];

/* Each control costs a picture, so a slow runner gets them a few at a time. */
const PART = 7;
const PARTS = Array.from({ length: Math.ceil(CONTROLS.length / PART) }, (_, i) =>
  CONTROLS.slice(i * PART, (i + 1) * PART),
);
const ROWS = MATERIALS.flatMap(([name, material]) =>
  PARTS.map((controls) => ({ name, material, controls, first: controls[0]?.name })),
);

describe.each(["dark", "light"] as const)("in %s", (mode) => {
  it.each(ROWS)("the keyboard rings every glass control in $name, from the $first", async (row) => {
    await page.viewport(1100, 700);
    const controls = mountControls(row.controls, row.material, mode);
    await commands.mouse("move", 1, 1);
    const sheet = sheetOf(controls);
    const before = await pixels(sheet);
    const bare: string[] = [];
    for (const { name, cell, owner } of controls) {
      const box = owner.getBoundingClientRect();
      const own = shadows(owner);
      await userEvent.tab();
      if (!cell.contains(document.activeElement)) throw new Error(`Tab passed by the ${name}`);
      await moved();
      const after = await pixels(sheet);
      const missing = ALL.filter((side) => !ringedSides(box, before, after).includes(side));
      if (missing.length > 0) bare.push(`${name}: ${missing.join(", ")}`);
      expect(shadows(owner), `${name} keeps its own shadow`).toEqual(expect.arrayContaining(own));
    }
    expect(bare).toEqual([]);
  });

  it.each(MATERIALS)("a mouse press rings no button in %s", async (_, material) => {
    await page.viewport(1100, 700);
    const buttons = mountControls(BUTTONS, material, mode);
    await commands.mouse("move", 1, 1);
    await moved();
    const sheet = sheetOf(buttons);
    const before = await pixels(sheet);
    for (const { name, owner } of buttons) {
      const box = owner.getBoundingClientRect();
      await commands.mouse("press", box.x + box.width / 2, box.y + box.height / 2);
      await commands.mouse("move", 1, 1);
      await moved();
      expect(document.activeElement, `${name} was pressed`).toBe(owner);
      expect(ringedSides(box, before, await pixels(sheet)), name).toEqual([]);
    }
  });
});
