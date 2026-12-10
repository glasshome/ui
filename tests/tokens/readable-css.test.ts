import { readFileSync } from "node:fs";
import { READABLE_CSS } from "@glasshome/widget-contract/widget-surface";
import { describe, expect, it } from "vitest";

const read = (file: string) => readFileSync(new URL(file, import.meta.url), "utf8");
const css = `${read("../../src/styles/theme.css")}\n${read("../../src/styles/globals.css")}`;

// The widget SDK's tokens.css sets these four, not ui.
const SET_BY_WIDGET_SDK = new Set([
  "--tone-info",
  "--tone-success",
  "--tone-warning",
  "--tone-accent",
]);

describe("ui styles", () => {
  it("declare every name a widget may read", () => {
    const missing = READABLE_CSS.names
      .filter((name) => !SET_BY_WIDGET_SDK.has(name))
      .filter((name) => !new RegExp(`${name}\\s*:`).test(css));
    expect(missing).toEqual([]);
  });
});
