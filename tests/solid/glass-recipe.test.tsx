import "../real-time-animations";
import { cleanup, render } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { afterTest } from "../harness/leaks";
import { Dialog, DialogContent, DialogHead } from "../../src/solid/dialog.js";
import { type Material, resolveMaterial } from "../../src/tokens/material.js";

afterEach(cleanup);

const themed = (material: Material, parent: HTMLElement = document.body) => {
  const root = document.createElement("div");
  for (const [name, value] of Object.entries(resolveMaterial(material, "dynamic", "dark"))) {
    root.style.setProperty(name, value);
  }
  parent.append(root);
  afterTest(() => root.remove());
  return root;
};

const glass = (parent: HTMLElement) => {
  const el = document.createElement("div");
  el.className = "glass";
  el.style.setProperty("--glass-light", "0.2");
  el.style.setProperty("--glass-shade", "0.2");
  parent.append(el);
  return el;
};

const radials = (el: Element) =>
  (getComputedStyle(el).backgroundImage.match(/radial-gradient/g) ?? []).length;

const FLAT_NO_SHEEN: Material = { v: 1, preset: "frosted", dials: { sheen: 0 } };
const SHEEN: Material = { v: 1, preset: "frosted", dials: { sheen: 0.4 } };

describe("Ink on an item", () => {
  it("draws its line on the item itself, with no pseudo of its own", () => {
    const item = glass(themed({ v: 1, preset: "chalk" }));
    item.classList.add("glass-item");
    expect(getComputedStyle(item, "::before").content).toBe("none");
    expect(getComputedStyle(item, "::after").content).toBe("none");
    expect(getComputedStyle(item).boxShadow).toContain("inset");
  });

  it("leaves every other surface its two passes", () => {
    const card = glass(themed({ v: 1, preset: "chalk" }));
    expect(getComputedStyle(card, "::before").content).toBe('""');
    expect(getComputedStyle(card, "::after").content).toBe('""');
  });
});

describe("the glass recipe draws only the terms its theme turns on", () => {
  it("draws no sheen, shade or relief gradient when the theme's sheen is 0 and the face is flat", () => {
    expect(radials(glass(themed(FLAT_NO_SHEEN)))).toBe(0);
  });

  it("draws the sheen and shade when the theme's sheen is above 0", () => {
    expect(radials(glass(themed(SHEEN)))).toBe(2);
  });

  it("draws the inner glow and inset shadows only when the theme turns them on", () => {
    const off = getComputedStyle(glass(themed(FLAT_NO_SHEEN))).boxShadow;
    const lit = themed({ v: 1, preset: "frosted", dials: { innerGlow: 0.5, inset: 0.5 } });
    const on = getComputedStyle(glass(lit)).boxShadow;
    expect(off).not.toContain("28px 36px -16px");
    expect(off).not.toContain("14px");
    expect(on).toContain("28px 36px -16px");
    expect(on).toContain("14px");
  });

  it("draws the sheen inside a material preview whose own theme turns it on", () => {
    const page = themed(FLAT_NO_SHEEN);
    const preview = themed(SHEEN, page);
    expect(radials(glass(preview))).toBe(2);
    expect(radials(glass(page))).toBe(0);
  });

  it("opens a dialog without animating a filter", () => {
    render(() => (
      <Dialog open>
        <DialogContent>
          <DialogHead icon="mdi:cog" title="Title" />
        </DialogContent>
      </Dialog>
    ));
    const panel = document.querySelector('[data-slot="dialog-content"]');
    const frames = (panel?.getAnimations() ?? []).flatMap((a) =>
      a.effect instanceof KeyframeEffect ? a.effect.getKeyframes() : [],
    );
    expect(frames.length).toBeGreaterThan(0);
    expect(frames.filter((f) => "filter" in f)).toEqual([]);
  });
});
