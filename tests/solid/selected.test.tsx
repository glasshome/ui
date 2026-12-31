/** What is chosen, against what it sits on: every theme, day and night, in every material and a raised one. */
import { cleanup, render } from "@solidjs/testing-library";
import { For } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import { CARD_SURFACE } from "../../src";
import {
  ChipButton,
  Dock,
  Tabs,
  TabsList,
  TabsTrigger,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
} from "../../src/solid";
import { type Material, resolveMaterial, THEME_PRESETS } from "../../src/tokens";
import { contrast, painted } from "../harness/contrast";
import { AA, type Mode, PRESET_IDS, theme, themeVars } from "../harness/filled-buttons";
import { settle } from "../harness/mount";
import { pixels } from "../harness/pixels";

const EDGE = 3;
const MATERIALS: Material[] = [
  ...PRESET_IDS.map((preset): Material => ({ v: 1, preset })),
  { v: 1, preset: "frosted", dials: { face: "raised" } },
];
const nameOf = (material: Material) => (material.dials ? "raised" : material.preset);

afterEach(() => {
  cleanup();
  document.documentElement.classList.remove("dark");
});

function Kit() {
  return (
    <>
      <ToggleGroup value="on" data-kind="group">
        <ToggleGroupItem value="off">Off</ToggleGroupItem>
        <ToggleGroupItem value="on">Balanced</ToggleGroupItem>
        <ToggleGroupItem value="more">More</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup multiple value={["on"]} data-kind="multi">
        <ToggleGroupItem value="off">Off</ToggleGroupItem>
        <ToggleGroupItem value="on">Balanced</ToggleGroupItem>
        <ToggleGroupItem value="more">More</ToggleGroupItem>
      </ToggleGroup>
      <Tabs value="on" data-kind="tabs">
        <TabsList>
          <TabsTrigger value="off">Off</TabsTrigger>
          <TabsTrigger value="on">Balanced</TabsTrigger>
        </TabsList>
      </Tabs>
      <div data-kind="toggle" class="w-fit">
        <Toggle pressed>Balanced</Toggle>
      </div>
      <div data-kind="chip" class="w-fit">
        <ChipButton pressed onClick={() => {}}>
          Balanced
        </ChipButton>
      </div>
    </>
  );
}

async function sheet(id: string, mode: Mode) {
  document.documentElement.classList.toggle("dark", mode === "dark");
  await page.viewport(1200, 900);
  const view = render(() => (
    <div
      data-testid="sheet"
      class="grid grid-cols-3 gap-3 p-3"
      style={{ ...themeVars(theme(id), mode), background: "var(--background)" }}
    >
      <For each={MATERIALS}>
        {(material) => (
          <div
            data-material={nameOf(material)}
            class={`flex flex-col gap-4 p-4 ${CARD_SURFACE}`}
            style={resolveMaterial(material, "dynamic", mode)}
          >
            <Kit />
          </div>
        )}
      </For>
    </div>
  ));
  await settle();
  return view.getByTestId("sheet");
}

const chosen = (el: Element) =>
  el.querySelector<HTMLElement>('[data-pressed], [data-selected], [aria-pressed="true"]') ??
  undefined;

describe.each(["light", "dark"] as const)("a selected choice in a %s theme", (mode) => {
  it.each(THEME_PRESETS.map((preset) => preset.id))(
    "stands out by its edge, and its words read, under %s",
    async (id) => {
      const root = await sheet(id, mode);
      const at = await pixels(root);
      const weak: string[] = [];
      const kinds = root.querySelectorAll<HTMLElement>("[data-kind]");
      expect(kinds).toHaveLength(MATERIALS.length * 5);
      for (const kind of kinds) {
        const item = chosen(kind);
        if (!item) throw new Error(`nothing chosen in ${kind.dataset.kind}`);
        const name = `${kind.closest("[data-material]")?.getAttribute("data-material")} ${kind.dataset.kind}`;
        const box = item.getBoundingClientRect();
        const middle = box.top + box.height / 2;
        const beside = at(box.right + 3, middle);
        let edge = 0;
        for (const dx of [-3, -2, -1, 0, 1]) {
          edge = Math.max(edge, contrast(at(box.right + dx, middle), beside));
        }
        if (edge < EDGE) weak.push(`${name} edge ${edge.toFixed(2)}`);
        const ink = painted(getComputedStyle(item).color);
        const words = contrast(ink, at(box.left + 6, middle));
        if (words < AA) weak.push(`${name} words ${words.toFixed(2)}`);
      }
      expect(weak).toEqual([]);
    },
  );

  it.each(THEME_PRESETS.map((preset) => preset.id))(
    "in the dock reads on its fill, under %s",
    async (id) => {
      document.documentElement.classList.toggle("dark", mode === "dark");
      const view = render(() => (
        <div
          data-testid="sheet"
          class="flex w-fit flex-col gap-3 p-6"
          style={{ ...themeVars(theme(id), mode), background: "var(--background)" }}
        >
          <For each={MATERIALS}>
            {(material) => (
              <div
                data-material={nameOf(material)}
                style={resolveMaterial(material, "dynamic", mode)}
              >
                <Dock
                  items={[
                    { id: "a", icon: <i />, label: "Board 1", isActive: true },
                    { id: "b", icon: <i />, label: "Board 2" },
                  ]}
                />
              </div>
            )}
          </For>
        </div>
      ));
      await settle();
      const at = await pixels(view.getByTestId("sheet"));
      const weak: string[] = [];
      for (const item of view.container.querySelectorAll<HTMLElement>("[data-lit]")) {
        const name = item.closest("[data-material]")?.getAttribute("data-material");
        const icon = item.querySelector('[data-slot="dock-item-icon"]');
        if (!icon) throw new Error("no icon");
        const box = item.getBoundingClientRect();
        const fill = at(box.left + box.width / 2, box.top + 6);
        const ink = contrast(painted(getComputedStyle(icon).color), fill);
        if (ink < EDGE) weak.push(`${name} icon ${ink.toFixed(2)}`);
        const stands = contrast(fill, at(box.right + 1, box.top + box.height / 2));
        if (stands < EDGE) weak.push(`${name} fill ${stands.toFixed(2)}`);
      }
      expect(view.container.querySelectorAll("[data-lit]")).toHaveLength(MATERIALS.length);
      expect(weak).toEqual([]);
    },
  );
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
