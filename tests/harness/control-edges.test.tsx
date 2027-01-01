/** A control that is off or empty is found by its edge: every theme, day and night, in every material. */
import { cleanup } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { Checkbox, Input, RadioGroup, RadioGroupItem, Switch } from "../../src/solid";
import { THEME_PRESETS } from "../../src/tokens";
import { EDGE, edgeContrast, MATERIALS, materialSheet } from "./material-sheet";
import { pixels } from "./pixels";

afterEach(() => {
  cleanup();
  document.documentElement.classList.remove("dark");
});

const PARTS = {
  switch: '[data-slot="switch"]',
  field: "input:not([type])",
  checkbox: '[data-slot="checkbox-box"]',
  radio: '[data-slot="radio-group-item-control"]',
};

const Kit = () => (
  <div class="flex items-center gap-6">
    <Switch checked={false} aria-label="Lamp" />
    <Input class="w-32" aria-label="Name" />
    <Checkbox checked={false} aria-label="Agree" />
    <RadioGroup value="" aria-label="Side">
      <RadioGroupItem value="left" aria-label="Left" />
    </RadioGroup>
  </div>
);

describe.each(["light", "dark"] as const)("a control at rest in a %s theme", (mode) => {
  it.each(THEME_PRESETS.map((preset) => preset.id))("has an edge of 3:1 under %s", async (id) => {
    const root = await materialSheet(id, mode, Kit);
    const at = await pixels(root);
    const weak: string[] = [];
    for (const [name, selector] of Object.entries(PARTS)) {
      const parts = root.querySelectorAll(selector);
      expect(parts, name).toHaveLength(MATERIALS.length);
      for (const part of parts) {
        const edge = edgeContrast(at, part);
        const material = part.closest("[data-material]")?.getAttribute("data-material");
        if (edge < EDGE) weak.push(`${material} ${name} ${edge.toFixed(2)}`);
      }
    }
    expect(weak).toEqual([]);
  });
});
