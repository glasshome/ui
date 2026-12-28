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

const ALL = ["top", "bottom", "left", "right"];

describe.each(["dark", "light"] as const)("in %s", (mode) => {
  it.each(MATERIALS)("the keyboard rings every glass control in %s", async (_, material) => {
    await page.viewport(1100, 700);
    const controls = mountControls(CONTROLS, material, mode);
    await commands.mouse("move", 1, 1);
    const bare: string[] = [];
    for (const { name, cell, owner } of controls) {
      const before = await pixels(cell);
      const box = owner.getBoundingClientRect();
      const own = shadows(owner);
      await userEvent.tab();
      if (!cell.contains(document.activeElement)) throw new Error(`Tab passed by the ${name}`);
      await moved();
      const after = await pixels(cell);
      const missing = ALL.filter((side) => !ringedSides(box, before, after).includes(side));
      if (missing.length > 0) bare.push(`${name}: ${missing.join(", ")}`);
      expect(shadows(owner), `${name} keeps its own shadow`).toEqual(expect.arrayContaining(own));
    }
    expect(bare).toEqual([]);
  });

  it.each(MATERIALS)("a mouse press rings no button in %s", async (_, material) => {
    await page.viewport(1100, 700);
    for (const { name, cell, owner } of mountControls(BUTTONS, material, mode)) {
      await commands.mouse("move", 1, 1);
      await moved();
      const before = await pixels(cell);
      const box = owner.getBoundingClientRect();
      await commands.mouse("press", box.x + box.width / 2, box.y + box.height / 2);
      await commands.mouse("move", 1, 1);
      await moved();
      expect(document.activeElement, `${name} was pressed`).toBe(owner);
      expect(ringedSides(box, before, await pixels(cell)), name).toEqual([]);
    }
  });
});
