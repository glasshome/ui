/** Every way ui draws what is chosen, and what is wrong with each one's edge, fill and words in pixels. */
import { For } from "solid-js";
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
import { type Material, resolveMaterial } from "../../src/tokens";
import { contrast, painted } from "./contrast";
import { AA, type Mode } from "./filled-buttons";
import { EDGE, edgeContrast, nameOf } from "./material-sheet";
import { pixels } from "./pixels";

export function ChoiceKit() {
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

export const chosen = (el: Element) =>
  el.querySelector<HTMLElement>('[data-pressed], [data-selected], [aria-pressed="true"]') ??
  undefined;

/** Every choice on the sheet whose edge or words fall short. */
export async function weakChoices(root: HTMLElement, expected: number): Promise<string[]> {
  const at = await pixels(root);
  const weak: string[] = [];
  const kinds = root.querySelectorAll<HTMLElement>("[data-kind]");
  if (kinds.length !== expected) throw new Error(`${kinds.length} choices, wanted ${expected}`);
  for (const kind of kinds) {
    const item = chosen(kind);
    if (!item) throw new Error(`nothing chosen in ${kind.dataset.kind}`);
    const name = `${kind.closest("[data-material]")?.getAttribute("data-material")} ${kind.dataset.kind}`;
    const box = item.getBoundingClientRect();
    const middle = box.top + box.height / 2;
    const edge = edgeContrast(at, item);
    if (edge < EDGE) weak.push(`${name} edge ${edge.toFixed(2)}`);
    const words = contrast(painted(getComputedStyle(item).color), at(box.left + 6, middle));
    if (words < AA) weak.push(`${name} words ${words.toFixed(2)}`);
  }
  return weak;
}

export function DockSheet(props: { materials: Material[]; mode: Mode }) {
  return (
    <div data-testid="sheet" class="bg-background flex w-fit flex-col gap-3 p-6">
      <For each={props.materials}>
        {(material) => (
          <div
            data-material={nameOf(material)}
            style={resolveMaterial(material, "dynamic", props.mode)}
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
  );
}

/** Every lit dock item whose icon or fill falls short. */
export async function weakDockItems(root: HTMLElement, expected: number): Promise<string[]> {
  const at = await pixels(root);
  const weak: string[] = [];
  const lit = root.querySelectorAll<HTMLElement>("[data-lit]");
  if (lit.length !== expected) throw new Error(`${lit.length} lit items, wanted ${expected}`);
  for (const item of lit) {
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
  return weak;
}
