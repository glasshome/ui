/** Every control that wears the glass, and whether a ring stands round it. */
import { render } from "@solidjs/testing-library";
import { type JSX } from "@solidjs/web";
import { For } from "solid-js";
import {
  Button,
  Checkbox,
  GlyphTile,
  GlyphTileGroup,
  IconTile,
  Input,
  OptionCard,
  OptionCardGroup,
  RadioGroup,
  RadioGroupItem,
  SectionRow,
  Slider,
  SlotButton,
  Switch,
  Textarea,
  Toggle,
} from "../../src/solid";
import { type Material, resolveMaterial } from "../../src/tokens";
import { PRESET_IDS } from "./filled-buttons";
import { pixels } from "./pixels";

/** Every built-in material, and the raised face a creator can pick. */
export const MATERIALS: [name: string, Material][] = [
  ...PRESET_IDS.map((preset): [string, Material] => [preset, { v: 1, preset }]),
  ["a raised face", { v: 1, preset: "frosted", dials: { face: "raised" } }],
];

export type Control = { name: string; view: () => JSX.Element; owner: string };

export const BUTTONS: Control[] = (
  ["default", "destructive", "secondary", "outline", "outline-destructive"] as const
).map((variant) => ({
  name: `${variant} button`,
  view: () => <Button variant={variant}>Install</Button>,
  owner: '[data-slot="button"]',
}));

export const CONTROLS: Control[] = [
  ...BUTTONS,
  {
    name: "outline toggle",
    view: () => <Toggle variant="outline">Bold</Toggle>,
    owner: '[data-slot="toggle"]',
  },
  {
    name: "pressed toggle",
    view: () => (
      <Toggle variant="outline" pressed>
        Bold
      </Toggle>
    ),
    owner: '[data-slot="toggle"]',
  },
  { name: "switch", view: () => <Switch aria-label="Lamp" />, owner: '[data-slot="switch"]' },
  {
    name: "switch that is on",
    view: () => <Switch aria-label="Lamp" checked />,
    owner: '[data-slot="switch"]',
  },
  { name: "checkbox", view: () => <Checkbox>Lamp</Checkbox>, owner: '[data-slot="checkbox-box"]' },
  {
    name: "ticked checkbox",
    view: () => <Checkbox checked>Lamp</Checkbox>,
    owner: '[data-slot="checkbox-box"]',
  },
  {
    name: "radio",
    view: () => (
      <RadioGroup value="a" aria-label="Room">
        <RadioGroupItem value="a">Hall</RadioGroupItem>
      </RadioGroup>
    ),
    owner: '[data-slot="radio-group-item-control"]',
  },
  {
    name: "slider",
    view: () => (
      <div class="w-40">
        <Slider value={[50]} aria-label="Level" />
      </div>
    ),
    owner: '[data-slot="slider-thumb"]',
  },
  { name: "field", view: () => <Input aria-label="Name" />, owner: "input" },
  { name: "text area", view: () => <Textarea aria-label="Note" />, owner: "textarea" },
  {
    name: "icon tile",
    view: () => <IconTile icon="lucide:sun" label="Sun" onPress={() => {}} />,
    owner: "button",
  },
  {
    name: "slot button",
    view: () => <SlotButton label="Sun">1</SlotButton>,
    owner: '[data-slot="slot-button-face"]',
  },
  {
    name: "glyph tile",
    view: () => (
      <GlyphTileGroup value="b" onChange={() => {}} aria-label="Sky">
        <GlyphTile value="a" icon="lucide:sun" label="Sun" name="Sun" />
      </GlyphTileGroup>
    ),
    owner: '[data-slot="glyph-tile"]',
  },
  {
    name: "option card",
    view: () => (
      <OptionCardGroup value="a" onChange={() => {}} aria-label="Plan">
        <OptionCard value="a" title="Home" />
      </OptionCardGroup>
    ),
    owner: '[data-slot="option-card"]',
  },
  {
    name: "section row",
    view: () => (
      <SectionRow interactive tabindex={0} class="p-4">
        Lamp
      </SectionRow>
    ),
    owner: '[data-slot="section-row"]',
  },
  {
    name: "radio nobody picked",
    view: () => (
      <RadioGroup aria-label="Room">
        <RadioGroupItem value="a">Hall</RadioGroupItem>
      </RadioGroup>
    ),
    owner: '[data-slot="radio-group-item-control"]',
  },
];

/** One control a cell, with room for a ring round it. */
export function mountControls(controls: Control[], material: Material, mode: "dark" | "light") {
  document.documentElement.classList.toggle("dark", mode === "dark");
  render(() => (
    <div
      class="bg-background text-foreground flex flex-wrap items-start gap-2 p-4"
      style={resolveMaterial(material, "dynamic", mode)}
    >
      <For each={controls}>
        {(control) => (
          <div class="p-5" data-cell="">
            {control.view()}
          </div>
        )}
      </For>
    </div>
  ));
  return [...document.querySelectorAll<HTMLElement>("[data-cell]")].map((cell, i) => {
    const owner = cell.querySelector<HTMLElement>(controls[i]?.owner ?? "");
    if (!owner) throw new Error(`no ${controls[i]?.name}`);
    return { name: controls[i]?.name ?? "", cell, owner };
  });
}

/** Every shadow a surface draws, but for the ones nobody sees. */
export const shadows = (el: HTMLElement) =>
  getComputedStyle(el)
    .boxShadow.split(/,(?![^(]*\))/)
    .map((shadow) => shadow.trim())
    .filter((shadow) => shadow !== "none" && !shadow.startsWith("rgba(0, 0, 0, 0)"));

type Read = Awaited<ReturnType<typeof pixels>>;
const SPOTS = Array.from({ length: 21 }, (_, i) => 0.4 + i * 0.01);
const REACH = 12;

/** The sides of `box` with a new band along their middle; Chalk leaves gaps in its three pixels. */
export function ringedSides(box: DOMRect, before: Read, after: Read): string[] {
  const at = (share: number, from: number, size: number) => from + share * size;
  const sides: Record<string, (share: number, out: number) => [number, number]> = {
    top: (share, out) => [at(share, box.left, box.width), box.top - out],
    bottom: (share, out) => [at(share, box.left, box.width), box.bottom + out - 1],
    left: (share, out) => [box.left - out, at(share, box.top, box.height)],
    right: (share, out) => [box.right + out - 1, at(share, box.top, box.height)],
  };
  const changed = (x: number, y: number) => {
    const [old, now] = [before(x, y), after(x, y)];
    return Math.max(...old.map((value, i) => Math.abs(value - (now[i] ?? value)))) >= 8;
  };
  return Object.entries(sides)
    .filter(([, point]) => {
      let band = 0;
      for (const share of SPOTS)
        for (let out = 1; out <= REACH; out++) if (changed(...point(share, out))) band++;
      return band / SPOTS.length >= 1.2;
    })
    .map(([side]) => side);
}
