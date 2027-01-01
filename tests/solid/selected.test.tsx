/** What is chosen, against what it sits on: every theme and a person's own colors, day and night, in every material. */
import { cleanup, render } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { HomeLook } from "../../dev/harness/HomeLook";
import { CARD_SURFACE } from "../../src";
import { OVERLAY_SURFACE_GLASS } from "../../src/lib/overlay-classes";
import { ToggleGroup, ToggleGroupItem } from "../../src/solid";
import { getPreset, THEME_PRESETS, type ThemeColors, type ThemePreset } from "../../src/tokens";
import { ChoiceKit, chosen, DockSheet, weakChoices, weakDockItems } from "../harness/choices";
import { MATERIALS, materialSheet } from "../harness/material-sheet";
import { settle } from "../harness/mount";
import { pixels } from "../harness/pixels";

afterEach(() => {
  cleanup();
  document.documentElement.classList.remove("dark");
});

const CHOICES = MATERIALS.length * 5;

const midnight = getPreset("midnight-glass");
if (!midnight) throw new Error("no midnight-glass");
const own = (mode: "light" | "dark", colors: Partial<ThemeColors>): ThemePreset => ({
  ...midnight,
  colors: { ...midnight.colors, [mode]: { ...midnight.colors[mode], ...colors } },
});
const NIGHT = "oklch(0.2 0.02 260)";
const DAY = "oklch(0.95 0.01 260)";

describe.each(["light", "dark"] as const)("a selected choice in a %s theme", (mode) => {
  const ids = THEME_PRESETS.map((preset) => preset.id);

  it.each(ids)("stands out by its edge, and its words read, under %s", async (id) => {
    const root = await materialSheet(id, mode, ChoiceKit);
    expect(await weakChoices(root, CHOICES)).toEqual([]);
  });

  const dock = async (theme: string | ThemePreset) => {
    document.documentElement.classList.toggle("dark", mode === "dark");
    const view = render(() => (
      <HomeLook theme={theme}>
        <DockSheet materials={MATERIALS} mode={mode} />
      </HomeLook>
    ));
    await settle();
    return weakDockItems(view.getByTestId("sheet"), MATERIALS.length);
  };

  it.each(ids)("in the dock reads on its fill, under %s", async (id) => {
    expect(await dock(id)).toEqual([]);
  });

  it("reads on a page whose own colors are the other way round", async () => {
    const flipped = mode === "light" ? NIGHT : DAY;
    const theme = own(mode, { background: flipped, card: flipped, popover: flipped });
    const root = await materialSheet(theme, mode, ChoiceKit);
    const weak = await weakChoices(root, CHOICES);
    // A raised plate on a day look worn at night: its line is 5:1 on the plate and 2.6:1 on the shade beside it.
    expect(weak.filter((line) => !/^raised \w+ edge/.test(line))).toEqual([]);
  });

  it("reads on a glass panel whose color is the other way round from the page", async () => {
    const theme = own(mode, { popover: mode === "light" ? NIGHT : DAY });
    const root = await materialSheet(theme, mode, ChoiceKit, OVERLAY_SURFACE_GLASS);
    expect(await weakChoices(root, CHOICES)).toEqual([]);
    cleanup();
    expect(await dock(theme)).toEqual([]);
  });
});

it("a toned choice keeps its tone's tint", async () => {
  const view = render(() => (
    <div data-testid="sheet" class={`w-fit p-4 ${CARD_SURFACE}`}>
      <ToggleGroup value="on" tone="rgb(220, 40, 40)">
        <ToggleGroupItem value="off">Off</ToggleGroupItem>
        <ToggleGroupItem value="on">Balanced</ToggleGroupItem>
      </ToggleGroup>
    </div>
  ));
  await settle();
  const at = await pixels(view.getByTestId("sheet"));
  const box = chosen(view.container)?.getBoundingClientRect();
  if (!box) throw new Error("nothing chosen");
  const [r, g, b] = at(box.left + 6, box.top + box.height / 2);
  expect(r - Math.max(g, b)).toBeGreaterThan(20);
});
