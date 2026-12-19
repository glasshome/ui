import { expect, it } from "vitest";
import * as root from "../src/index.js";
import * as solid from "../src/solid/index.js";

it("every runtime name has exactly one entry", () => {
  expect(Object.keys(root).filter((name) => name in solid)).toEqual([]);
});
