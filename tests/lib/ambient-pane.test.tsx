import { cleanup, render, screen } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { AMBIENT_PANE_GLASS, ambientPaneStyle } from "../../src/index.js";

afterEach(cleanup);

const SEEDS = Array.from({ length: 60 }, (_, i) => i * 2654435761);
const variableOf = (layer: string) => layer.match(/var\((--_snow-pile-\d+)\)/)?.[1] ?? "";
const widthOf = (layer: string) =>
  layer
    .match(/min\((\d+)%, (\d+)px\)/)
    ?.slice(1)
    .map(Number) ?? [];

const fitOf = (layer: string) =>
  Number(layer.match(/min\(\d+%, \d+px, (\d+)px\)/)?.[1] ?? Number.NaN);

describe("what the snow leaves inside a pane's glass", () => {
  it("each seed piles its own snow, and the same seed the same snow again", () => {
    const layers = SEEDS.slice(0, 12).map(
      (seed) => ambientPaneStyle("snow", seed)["--ambient-pane"],
    );
    expect(ambientPaneStyle("snow", SEEDS[3] ?? 0)["--ambient-pane"]).toBe(layers[3]);
    expect(new Set(layers).size).toBe(12);
    for (const layer of layers)
      expect(layer).toMatch(/ right bottom \/ min\(\d+%, \d+px\) auto no-repeat$/);
  });

  it("names only snow the stylesheet draws, in both schemes, and reaches every one", () => {
    render(() => <div data-testid="dark" class="dark" />);
    const names = new Set(
      SEEDS.map((seed) => variableOf(ambientPaneStyle("snow", seed)["--ambient-pane"])),
    );
    expect([...names].sort()).toEqual(["--_snow-pile-0", "--_snow-pile-1", "--_snow-pile-2"]);
    const dark = getComputedStyle(screen.getByTestId("dark"));
    const light = getComputedStyle(document.documentElement);
    for (const name of names) {
      expect(light.getPropertyValue(name)).toMatch(/url\(.*snow-pile-light-\d\.webp/);
      expect(dark.getPropertyValue(name)).toMatch(/url\(.*snow-pile-dark-\d\.webp/);
    }
  });

  it("heavier snow reaches further into the pane", () => {
    for (const seed of SEEDS.slice(0, 12)) {
      const [lightShare = 0, lightCap = 0] = widthOf(
        ambientPaneStyle("snow", seed, 0.35)["--ambient-pane"],
      );
      const [heavyShare = 0, heavyCap = 0] = widthOf(
        ambientPaneStyle("snow", seed, 1)["--ambient-pane"],
      );
      expect(lightShare).toBeLessThan(heavyShare);
      expect(lightCap).toBeLessThan(heavyCap);
    }
  });

  it("given its height, a short pane holds the whole pile and a tall one keeps it as it was", () => {
    for (const seed of SEEDS.slice(0, 12)) {
      const [, cap = 0] = widthOf(ambientPaneStyle("snow", seed)["--ambient-pane"]);
      const header = fitOf(ambientPaneStyle("snow", seed, 1, 57)["--ambient-pane"]);
      expect((header * 3) / 4).toBeLessThanOrEqual(57);
      expect(fitOf(ambientPaneStyle("snow", seed, 1, 400)["--ambient-pane"])).toBeGreaterThan(cap);
    }
  });

  it("a pane's own glass lays the snow over its fill; glass nested inside it lays none", () => {
    render(() => (
      <div style={ambientPaneStyle("snow", 11)}>
        <style>{`.pane { ${AMBIENT_PANE_GLASS} }`}</style>
        <div data-testid="pane" class="pane glass">
          <div data-testid="inner" class="glass" />
        </div>
      </div>
    ));
    const layers = (testId: string) => getComputedStyle(screen.getByTestId(testId)).backgroundImage;
    expect(layers("pane")).toMatch(/^url\("[^"]*snow-pile-light-\d\.webp"\), /);
    expect(layers("inner")).toMatch(/^none, /);
  });
});
