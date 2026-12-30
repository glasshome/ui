/* CatalogItem on every material: a fill that shows its hue, no blur, and a focus ring clear of the drawn line. */
import { cleanup, render } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { CatalogItem, HeroItem } from "../../src/solid";
import { MATERIAL_PRESETS, type MaterialPresetId, resolveMaterial } from "../../src/tokens";
import { settle } from "../harness/mount";

afterEach(cleanup);

const PRESETS = Object.keys(MATERIAL_PRESETS) as MaterialPresetId[];

function show(preset: MaterialPresetId, hue: number) {
  render(() => (
    <div style={{ width: "200px", ...resolveMaterial({ v: 1, preset }, "dynamic", "dark") }}>
      <CatalogItem name="Clock" icon="lucide:clock" hue={hue} onOpen={() => {}} />
      <HeroItem name="Clock" icon="lucide:clock" hue={hue} line="The time" onOpen={() => {}} />
    </div>
  ));
}

function picture(): CSSStyleDeclaration {
  const found = document.querySelector('[data-slot="catalog-item-picture"]');
  if (!found) throw new Error("no picture");
  return getComputedStyle(found);
}

describe("CatalogItem materials", () => {
  it("shows its hue on every material", () => {
    for (const preset of PRESETS) {
      const fills = [20, 220].map((hue) => {
        show(preset, hue);
        const fill = picture().backgroundImage;
        cleanup();
        return fill;
      });
      expect(fills[0], preset).not.toBe(fills[1]);
    }
  });

  it("tints an item without a picture as faintly as one with it", () => {
    for (const preset of PRESETS) {
      const fills = [false, true].map((drawn) => {
        render(() => (
          <div style={{ width: "200px", ...resolveMaterial({ v: 1, preset }, "dynamic", "dark") }}>
            <CatalogItem
              name="Clock"
              icon="lucide:clock"
              hue={220}
              picture={drawn ? <span /> : undefined}
              onOpen={() => {}}
            />
          </div>
        ));
        const fill = picture().backgroundImage;
        cleanup();
        return fill;
      });
      expect(fills[0], preset).toBe(fills[1]);
    }
  });

  it("blurs nothing behind it on any material", () => {
    for (const preset of PRESETS) {
      show(preset, 220);
      for (const part of document.querySelectorAll(
        '[data-slot^="catalog-item"], [data-slot^="hero-item"]',
      ))
        expect(getComputedStyle(part).backdropFilter, preset).toBe("none");
      cleanup();
    }
  });

  it("draws the focus ring inside Chalkboard's line", async () => {
    show("chalk", 220);
    await userEvent.keyboard("{Tab}");
    await settle();
    expect(picture().outlineStyle).toBe("solid");
    const CHALK_LINE = 3;
    const ring = Number.parseFloat(picture().outlineWidth);
    expect(Number.parseFloat(picture().outlineOffset)).toBeLessThanOrEqual(-ring - CHALK_LINE);
  });
});
