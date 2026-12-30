/** A glass button a finger pressed stands in no ring. */
import { cleanup } from "@solidjs/testing-library";
import { afterEach, expect, it } from "vitest";
import { commands, page } from "vitest/browser";
import { moved } from "../harness/filled-buttons";
import { BUTTONS, MATERIALS, mountControls, ringedSides } from "../harness/focus-ring";
import { pixels } from "../harness/pixels";

afterEach(cleanup);

it.each(MATERIALS)("a finger rings no button in %s", async (_, material) => {
  await page.viewport(1100, 700);
  for (const { name, cell, owner } of mountControls(BUTTONS, material, "light")) {
    const before = await pixels(cell);
    const box = owner.getBoundingClientRect();
    const pressed = new Promise((done) => owner.addEventListener("click", done, { once: true }));
    await commands.touch("down", box.x + box.width / 2, box.y + box.height / 2);
    await commands.touch("up", box.x + box.width / 2, box.y + box.height / 2);
    await pressed;
    await expect.poll(() => owner.matches(":active")).toBe(false);
    await moved();
    expect(ringedSides(box, before, await pixels(cell)), name).toEqual([]);
  }
});
