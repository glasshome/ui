import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { CARD_SURFACE_BASE, SECTION_ROW_SURFACE } from "../../src/lib/card-classes.js";

// Read from disk: happy-dom computes no cascade, so the shipped text is the only
// place this contract exists at test time.
const here = dirname(fileURLToPath(import.meta.url));
const globals = readFileSync(resolve(here, "../../src/styles/globals.css"), "utf8");
const theme = readFileSync(resolve(here, "../../src/styles/theme.css"), "utf8");

const property = (name: string) => {
  const start = globals.indexOf(`@property ${name} {`);
  if (start === -1) throw new Error(`${name} is not registered`);
  return globals.slice(start, globals.indexOf("}", start));
};

describe("the material tier", () => {
  it.each([
    ["--material-blur", "<length>", "24px"],
    ["--material-clarity", "<percentage>", "60%"],
    ["--material-depth", "<number>", "1"],
    ["--material-tint", "<number>", "1"],
    ["--material-edge-width", "<length>", "1px"],
    ["--material-edge-ink", "<number>", "0"],
    ["--material-edge-accent", "<number>", "0"],
    ["--material-glow", "<length>", "0px"],
    ["--material-ink-level", "<number>", "0"],
    ["--material-ink-lift", "<number>", "0"],
  ])("%s is registered, inheriting, with the Frosted default", (name, syntax, initial) => {
    const block = property(name);
    expect(block).toContain(`syntax: "${syntax}"`);
    expect(block).toContain("inherits: true");
    expect(block).toContain(`initial-value: ${initial}`);
  });

  it("the theme declares material blur without freezing the optional surface override", () => {
    expect(theme).toContain("--material-blur: 24px;");
    expect(theme).not.toMatch(/--glass-blur\s*:/);
    expect(theme).toContain("--material-clarity: 60%;");
    expect(theme).toContain("--material-ink-level: 0;");
    expect(theme).toContain("--_material-ink-level: 0;");
  });

  it("the preset terms sit in the formula, inert at zero", () => {
    expect(globals).toContain("border: var(--_material-edge-width) solid");
    expect(globals).toContain("var(--_material-ink) calc(var(--_material-edge-ink) * 100%)");
    expect(globals).toContain("--_material-reach: calc(0.35 + var(--glass-lift) * 1.45);");
    expect(globals).toContain(
      "--_glass-bloom: calc(var(--material-glow) * var(--_material-reach) * var(--_material-glow-out))",
    );
    expect(globals).toContain("0 0 calc(var(--_glass-bloom) * (1 - var(--glass-halo)))");
    expect(globals).toContain("var(--_material-hue) calc(var(--_material-edge-accent) * 100%)");
    expect(globals).toContain("oklch(from var(--_material-hue) l c h / 0.65)");
  });

  it("the Ink body turns on by a style query and draws fill and line on the surface's pseudos", () => {
    expect(globals).toContain("@container not style(--_material-ink-level: 0)");
    expect(globals).toContain("border: 3px solid var(--ink-line);");
    expect(globals).toContain("mask-clip: no-clip;");
    expect(globals).toContain("opacity: var(--_material-ink-level)");
    expect(theme).toMatch(/\.dark \{[\s\S]*--material-ink: oklch\(0\.68 0 0\);/);
  });

  it("sheen scales sheen and shade, edge the rim, shadow the lift; tint scales the wash", () => {
    expect(globals).toContain(
      "oklch(1 0 0 / calc(var(--glass-light) * var(--_material-sheen) * var(--_glass-shine)))",
    );
    expect(globals).toContain("oklch(0 0 0 / calc(var(--glass-shade) * var(--_material-sheen)))");
    expect(globals).toContain("0.22 * var(--glass-rim) +");
    expect(globals).toContain("calc(0.5 * var(--glass-rim) * var(--_material-edge))");
    expect(globals).toContain("oklch(0 0 0 / calc(var(--glass-lift) * var(--_material-shadow)))");
    expect(globals).toContain("var(--glass-tone) calc(var(--glass-wash) * var(--material-tint))");
    expect(globals).toContain(
      "var(--glass-tone-2) calc(var(--glass-wash-2) * var(--material-tint))",
    );
  });

  it("depth and tint morph with the other knobs on a theme switch", () => {
    expect(globals).toMatch(/--glass-transition:[\s\S]*--_material-depth, --material-tint/);
  });

  it("card surfaces take their translucency from clarity", () => {
    expect(CARD_SURFACE_BASE).toContain(
      "[--glass-base:color-mix(in_srgb,var(--card)_var(--material-clarity),transparent)]",
    );
    expect(SECTION_ROW_SURFACE).toContain("var(--material-clarity)");
  });

  const RETIRED = [
    "depth",
    "hue",
    "reach",
    "ink",
    "ink-level",
    "ink-lift",
    "edge-width",
    "edge-ink",
    "edge-accent",
  ];
  it.each(RETIRED)(
    "ui reads --_material-%s and only the :root alias names the retired twin",
    (suffix) => {
      const reads = (css: string) =>
        css.match(new RegExp(`var\\(--material-${suffix}\\b`, "g")) ?? [];
      expect(reads(globals)).toEqual([]);
      expect(reads(theme)).toEqual([]);
    },
  );
  it.each(["depth", "ink-level", "ink-lift", "edge-width", "edge-ink", "edge-accent"])(
    "--material-%s stays registered for SDK 1 sheets",
    (suffix) => expect(property(`--material-${suffix}`)).toContain("inherits: true"),
  );
});
