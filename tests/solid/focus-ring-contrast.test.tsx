/** The focus ring reads against what stands round it, in every theme, on the page and on a card. */
import { cleanup, render } from "@solidjs/testing-library";
import { For } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { CARD_SURFACE } from "../../src";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
  Input,
  InputGroup,
  InputGroupInput,
  PreviewTile,
  PreviewTileGroup,
  SwatchPicker,
  Term,
  Toggle,
} from "../../src/solid";
import { resolveMaterial, THEME_PRESETS } from "../../src/tokens";
import { contrast, painted } from "../harness/contrast";
import { type Mode, moved, themeVars } from "../harness/filled-buttons";
import { type Control, CONTROLS, mountControls } from "../harness/focus-ring";
import { pixels } from "../harness/pixels";

afterEach(() => {
  cleanup();
  document.documentElement.classList.remove("dark");
});

const FROSTED = { v: 1, preset: "frosted" } as const;
const MODES: Mode[] = ["dark", "light"];
const RINGED = {
  "default ring": () => <Button>Install</Button>,
  "red ring": () => <Button variant="destructive">Remove</Button>,
  "invalid ring": () => <Input class="w-32" aria-label="Name" aria-invalid="true" />,
};

describe.each(MODES)("in %s", (mode) => {
  it.each(THEME_PRESETS.map((preset) => preset.id))(
    "the ring stands 3:1 from the page and the card in %s",
    async (id) => {
      const preset = THEME_PRESETS.find((one) => one.id === id);
      if (!preset) throw new Error(`no theme ${id}`);
      await page.viewport(700, 300);
      document.documentElement.classList.toggle("dark", mode === "dark");
      render(() => (
        <div
          class="bg-background text-foreground flex flex-col gap-4 p-4"
          style={{ ...themeVars(preset, mode), ...resolveMaterial(FROSTED, "dynamic", mode) }}
        >
          <For each={["page", "card"]}>
            {(on) => (
              <div class={`flex w-fit ${on === "card" ? CARD_SURFACE : ""}`}>
                <For each={Object.entries(RINGED)}>
                  {([name, view]) => (
                    <div class="p-6" data-ringed={`${name} on the ${on}`}>
                      {view()}
                    </div>
                  )}
                </For>
              </div>
            )}
          </For>
        </div>
      ));
      await commands.mouse("move", 1, 1);
      const faint: string[] = [];
      for (const cell of document.querySelectorAll<HTMLElement>("[data-ringed]")) {
        const control = cell.querySelector<HTMLElement>("button, input");
        await userEvent.keyboard("{Shift}");
        control?.focus();
        if (!control?.matches(":focus-visible")) throw new Error("no focus shows");
        await moved();
        const read = await pixels(cell);
        const box = control.getBoundingClientRect();
        const middle = box.top + box.height / 2;
        const ratio = contrast(read(box.left - 2, middle), read(box.left - 16, middle));
        if (ratio < 3) faint.push(`${cell.dataset.ringed}: ${ratio.toFixed(2)}`);
      }
      expect(faint).toEqual([]);
    },
  );
});

const MORE: Control[] = [
  { name: "link button", view: () => <Button variant="link">More</Button>, owner: "button" },
  { name: "ghost button", view: () => <Button variant="ghost">More</Button>, owner: "button" },
  {
    name: "invalid button",
    view: () => <Button aria-invalid="true">Pick</Button>,
    owner: "button",
  },
  {
    name: "invalid toggle",
    view: () => <Toggle aria-invalid="true">Bold</Toggle>,
    owner: "button",
  },
  {
    name: "invalid field",
    view: () => <Input aria-label="Name" aria-invalid="true" />,
    owner: "input",
  },
  {
    name: "field in a group",
    view: () => (
      <InputGroup>
        <InputGroupInput aria-label="Name" />
      </InputGroup>
    ),
    owner: '[data-slot="input-group"]',
  },
  {
    name: "invalid field in a group",
    view: () => (
      <InputGroup>
        <InputGroupInput aria-label="Name" aria-invalid="true" />
      </InputGroup>
    ),
    owner: '[data-slot="input-group"]',
  },
  {
    name: "accordion",
    view: () => (
      <Accordion>
        <AccordionItem value="a">
          <AccordionTrigger>Lamp</AccordionTrigger>
          <AccordionContent>On</AccordionContent>
        </AccordionItem>
      </Accordion>
    ),
    owner: "button",
  },
  {
    name: "term",
    view: () => (
      <Term term={{ icon: "lucide:lightbulb", title: "Lamp", line: "It lights a room." }} />
    ),
    owner: "button",
  },
];

/** The colour of the ring round an element, from its shadow of no blur and some spread. */
function ringColor(el: HTMLElement): string | undefined {
  return getComputedStyle(el)
    .boxShadow.split(/,(?![^(]*\))/)
    .map((shadow) => shadow.trim())
    .find((shadow) => /0px 0px 0px [1-9][\d.]*px$/.test(shadow))
    ?.replace(/ 0px 0px 0px .*$/, "");
}

it.each(MODES)("every control draws its ring at full strength in %s", async (mode) => {
  await page.viewport(1100, 900);
  const controls = mountControls([...CONTROLS, ...MORE], FROSTED, mode);
  const token = (name: string) =>
    painted(getComputedStyle(document.documentElement).getPropertyValue(name)).join();
  const full = [token("--ring"), token("--destructive")];
  const faint: string[] = [];
  for (const { name, cell, owner } of controls) {
    while (!cell.contains(document.activeElement)) await userEvent.tab();
    await moved();
    const ring = ringColor(owner);
    // Laid over black and over white, only a colour with nothing see-through stays the same.
    const over = ["black", "white"].map((under) => painted(under, ring ?? "transparent").join());
    if (!over.every((color) => full.includes(color))) faint.push(`${name}: ${ring}`);
  }
  expect(faint).toEqual([]);
});

/* Both wear a ring once picked, on the very edge focus uses. */
it("focus shows on a picked swatch and a picked preview tile", async () => {
  render(() => (
    <div class="flex w-80 flex-col gap-4 p-8">
      <SwatchPicker
        value="#ff0000"
        onChange={() => {}}
        colors={["#ff0000", "#00ff00"]}
        aria-label="Colour"
      />
      <PreviewTileGroup value="a" onChange={() => {}} aria-label="Look">
        <PreviewTile value="a" label="Glass">
          <div />
        </PreviewTile>
      </PreviewTileGroup>
    </div>
  ));
  const drawn = () => {
    const swatch = document.querySelector('[data-slot="swatch-picker-swatch"]');
    const face = document.querySelector('[data-slot="preview-tile-face"]');
    if (!swatch || !face) throw new Error("no picked control");
    return [getComputedStyle(swatch), getComputedStyle(face, "::after")].map((s) => s.boxShadow);
  };
  const [swatchAtRest, tileAtRest] = drawn();
  await userEvent.tab();
  await moved();
  const [swatchInFocus, tileAside] = drawn();
  expect(swatchInFocus).not.toBe(swatchAtRest);
  expect(tileAside).toBe(tileAtRest);
  await userEvent.tab();
  await moved();
  const [swatchAside, tileInFocus] = drawn();
  expect(swatchAside).toBe(swatchAtRest);
  expect(tileInFocus).not.toBe(tileAtRest);
});
