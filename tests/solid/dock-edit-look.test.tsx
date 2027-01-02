import { render, screen } from "@solidjs/testing-library";
import { createSignal, flush } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { Dock, type DockItem, type DockProps } from "../../src/solid/dock.js";
import { settle } from "../harness/mount";

const items = (n: number, active = 0): DockItem[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `d${i}`,
    icon: <span />,
    label: `Dashboard ${i}`,
    isActive: i === active,
    onClick: () => {},
  }));

const Tools = () => (
  <div style={{ width: "360px", height: "44px", "flex-shrink": 0 }} data-testid="tools" />
);

const open = (id: string, over: Partial<NonNullable<DockProps["open"]>> = {}) => ({
  id,
  label: "Living room, edit",
  name: "Living room",
  onEdit: () => {},
  ...over,
});

async function mount(width: number, props: Partial<DockProps> & { items: DockItem[] }) {
  const view = render(() => (
    <div class="reduce-motion flex" style={{ width: `${width}px`, height: "600px" }}>
      <Dock editing editLook="plain" onAdd={() => {}} onRemove={() => {}} {...props} />
    </div>
  ));
  await settle();
  const all = (slot: string) => [...view.container.querySelectorAll(`[data-slot="${slot}"]`)];
  const box = (slot: string) => {
    const el = all(slot)[0];
    if (!el) throw new Error(`no ${slot}`);
    return el.getBoundingClientRect();
  };
  const item = (id: string) => {
    const el = view.container.querySelector<HTMLElement>(`[data-dock-id="${id}"]`);
    if (!el) throw new Error(`no ${id}`);
    return el;
  };
  return { ...view, all, box, item };
}

describe("the plain editing look", () => {
  it("draws no remove badge, and the add slot like any other item", async () => {
    const { all, box, item } = await mount(800, { items: items(3) });
    expect(all("dock-item-remove")).toHaveLength(0);
    const add = box("dock-add");
    const other = item("d1").getBoundingClientRect();
    expect([add.width, add.height]).toEqual([other.width, other.height]);
    const slot = all("dock-add")[0];
    if (!slot) throw new Error("no add slot");
    expect(getComputedStyle(slot).borderTopWidth).toBe("0px");
  });

  it("keeps every item still", () => {
    const view = render(() => <Dock editing editLook="plain" items={items(3)} />);
    const endless = view.container
      .getAnimations({ subtree: true })
      .filter((a) => a.effect?.getComputedTiming().iterations === Number.POSITIVE_INFINITY);
    expect(endless).toEqual([]);
  });
});

describe("the open item while editing", () => {
  it("carries its name and a pencil, and a press edits it", async () => {
    const onEdit = vi.fn();
    const { item, all } = await mount(800, { items: items(3), open: open("d0", { onEdit }) });
    const button = screen.getByRole("button", { name: "Living room, edit" });
    expect(button).toBe(item("d0"));
    expect(button.textContent).toContain("Living room");
    expect(all("dock-open")[0]?.querySelector("svg")).not.toBeNull();
    expect(button.getBoundingClientRect().width).toBeGreaterThan(
      item("d1").getBoundingClientRect().width + 40,
    );
    await userEvent.click(button);
    expect(onEdit).toHaveBeenCalledOnce();
  });

  it("says whether what it opens is open", async () => {
    const [pressed, setPressed] = createSignal(false);
    render(() => (
      <Dock editing editLook="plain" items={items(2)} open={open("d0", { pressed: pressed() })} />
    ));
    await settle();
    const button = screen.getByRole("button", { name: "Living room, edit" });
    expect(button.getAttribute("aria-pressed")).toBe("false");
    setPressed(true);
    flush();
    expect(button.getAttribute("aria-pressed")).toBe("true");
  });

  it("shows its name only once the item has room for it", async () => {
    const [editing, setEditing] = createSignal(false);
    const { item, all, box } = await mount(800, {
      items: items(3),
      open: open("d0"),
      get editing() {
        return editing();
      },
    });
    const shown = (slot: string) => all(slot).map((el) => getComputedStyle(el).visibility);
    setEditing(true);
    flush();
    expect(item("d0").getBoundingClientRect().width).toBe(item("d1").getBoundingClientRect().width);
    expect([...shown("dock-open-name"), ...shown("dock-open-corner")]).toEqual([
      "hidden",
      "hidden",
    ]);
    await settle();
    expect(shown("dock-open-name")).toEqual(["visible"]);
    expect(box("dock-open-name").right).toBeLessThanOrEqual(box("dock-open").right);
  });

  it("goes back to a plain item when editing ends", async () => {
    const [editing, setEditing] = createSignal(true);
    const view = render(() => (
      <div class="reduce-motion">
        <Dock editing={editing()} editLook="plain" items={items(2)} open={open("d0")} />
      </div>
    ));
    await settle();
    setEditing(false);
    flush();
    await settle();
    const [first, second] = [...view.container.querySelectorAll('[data-slot="dock-item"]')].map(
      (el) => el.getBoundingClientRect().width,
    );
    expect(first).toBe(second);
    expect(screen.queryByRole("button", { name: "Living room, edit" })).toBeNull();
  });

  it("cuts a long name at two and a half items with an ellipsis", async () => {
    const { all, item } = await mount(800, {
      items: items(3),
      open: open("d0", { name: "The room behind the kitchen and the hall" }),
    });
    const name = all("dock-open-name")[0];
    if (!(name instanceof HTMLElement)) throw new Error("no name");
    const slot = item("d1").getBoundingClientRect().width;
    expect(name.getBoundingClientRect().width).toBeCloseTo(2.5 * slot, 0);
    expect(name.scrollWidth).toBeGreaterThan(name.clientWidth);
    expect(getComputedStyle(name).textOverflow).toBe("ellipsis");
  });

  it("carries the pencil alone without a name", async () => {
    const { all } = await mount(800, { items: items(3), open: open("d0", { name: undefined }) });
    expect(all("dock-open-name")).toHaveLength(0);
    expect(all("dock-open")[0]?.getBoundingClientRect().width).toBeGreaterThan(0);
  });

  it.each([0, 9, 19])("leaves a strip that pages as it was, open at %s of 20", async (at) => {
    const { all, item } = await mount(340, { items: items(20, at), open: open(`d${at}`) });
    const bar = all("dock-bar")[0];
    if (!bar) throw new Error("no strip");
    const wide = item(`d${at}`).getBoundingClientRect().width;
    expect(wide).toBe(item(`d${at === 0 ? 1 : 0}`).getBoundingClientRect().width);
    bar.scrollTo({ left: bar.scrollWidth, behavior: "instant" });
    await settle();
    const end = all("dock-add")[0]?.getBoundingClientRect().right ?? 0;
    expect(Math.abs(end - bar.getBoundingClientRect().right)).toBeLessThan(1);
  });

  it("keeps a small pencil on the open item where the strip pages, and only there", async () => {
    const paged = await mount(340, { items: items(20), open: open("d0") });
    const corner = paged.box("dock-open-corner");
    const item = paged.item("d0").getBoundingClientRect();
    expect(corner.width).toBeGreaterThan(12);
    expect(corner.right).toBeLessThanOrEqual(item.right + 1);
    paged.unmount();
    const roomy = await mount(800, { items: items(3), open: open("d0") });
    expect(roomy.box("dock-open-corner").width).toBe(0);
  });

  it("reorders around the wide item by drag and by Alt and an arrow", async () => {
    const onReorder = vi.fn();
    const { item } = await mount(800, { items: items(4), open: open("d0"), onReorder });
    await userEvent.dragAndDrop(item("d2"), item("d0"));
    expect(onReorder).toHaveBeenLastCalledWith(["d2", "d0", "d1", "d3"]);
    item("d0").focus();
    await userEvent.keyboard("{Alt>}{ArrowRight}{/Alt}");
    expect(onReorder).toHaveBeenLastCalledWith(["d1", "d0", "d2", "d3"]);
  });
});

describe("a companion beside the dock", () => {
  const beside = { companion: <Tools />, companionOpen: true, companionBeside: true };

  it("stands in one row with it, each on its own glass, centered together", async () => {
    await page.viewport(1200, 700);
    const { box } = await mount(1100, { items: items(3), ...beside });
    const dock = box("dock-surface");
    const tools = box("dock-companion");
    const room = box("dock");
    expect(tools.left).toBeGreaterThan(dock.right);
    expect(tools.top + tools.height / 2).toBeCloseTo(dock.top + dock.height / 2, 0);
    expect(tools.height).toBeCloseTo(dock.height, 0);
    expect((dock.left + tools.right) / 2).toBeCloseTo(room.left + room.width / 2, 0);
  });

  it("stands above it in less than 60 rem, whatever the window holds", async () => {
    await page.viewport(1200, 700);
    const { box } = await mount(900, { items: items(3), ...beside });
    expect(box("dock-companion").bottom).toBeLessThanOrEqual(box("dock-surface").top);
  });

  it("takes its width from the strip, which pages in what is left", async () => {
    await page.viewport(1200, 700);
    const { box, all } = await mount(1100, { items: items(20), ...beside });
    expect(all("dock-page").filter((dot) => !dot.hasAttribute("inert")).length).toBeGreaterThan(1);
    expect(box("dock-surface").left).toBeGreaterThanOrEqual(box("dock").left);
    expect(box("dock-companion").right).toBeLessThanOrEqual(box("dock").right);
  });

  it("stays at the end of a side dock", async () => {
    await page.viewport(1200, 700);
    const { box } = await mount(1100, { items: items(3), ...beside, placement: "left" });
    expect(box("dock-companion").top).toBeGreaterThanOrEqual(box("dock-surface").bottom);
  });

  it("fits a phone with the dock under it", async () => {
    await page.viewport(390, 800);
    const { box } = await mount(390, { items: items(6), open: open("d0"), ...beside });
    for (const slot of ["dock-surface", "dock-companion"]) {
      expect(box(slot).left).toBeGreaterThanOrEqual(0);
      expect(box(slot).right).toBeLessThanOrEqual(390);
    }
  });
});
