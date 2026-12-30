import { expect, it } from "vitest";
import { Z } from "../../src/lib/layers.js";
import { MENU_ITEM, MENU_ITEM_BASE, MENU_ITEM_X } from "../../src/lib/menu-classes.js";

it("the menu row's horizontal padding is its own term, so an indented row can drop it", () => {
  expect(MENU_ITEM_X).toBe("px-2");
  expect(MENU_ITEM).toBe(`${MENU_ITEM_BASE} ${MENU_ITEM_X}`);
  expect(MENU_ITEM_BASE).not.toMatch(/(^|\s)p[xlr]-/);
});

it("sheet stacks under overlay", () => {
  expect(Z.sheet).toBeLessThan(Z.overlay);
});
