import { readFileSync } from "node:fs";
import { READABLE_CSS } from "@glasshome/widget-contract/widget-surface";
import { describe, expect, it } from "vitest";

const theme = readFileSync(new URL("../../src/styles/theme.css", import.meta.url), "utf8");

// Set per surface by the material engine or by the host, not declared in theme.css.
const SET_ELSEWHERE = new Set([
  "--material-face",
  "--material-pressed",
  "--material-raised",
  "--material-well",
  "--surface-tone",
  "--surface-wash",
  "--tone-info",
  "--tone-success",
  "--tone-warning",
  "--tone-accent",
]);

describe("theme.css", () => {
  it("declares every name a widget may read", () => {
    const missing = READABLE_CSS.names
      .filter((name) => !SET_ELSEWHERE.has(name))
      .filter((name) => !new RegExp(`${name}\\s*:`).test(theme));
    expect(missing).toEqual([]);
  });
});
