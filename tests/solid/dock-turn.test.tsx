import "../real-time-animations";
import { render } from "@solidjs/testing-library";
import { createSignal, flush } from "solid-js";
import { describe, expect, it } from "vitest";
import { cdp } from "vitest/browser";
import { Dock } from "../../src/solid/dock.js";
import { settle } from "../harness/mount";

const OVERFLOWING_BOX = 340;
const SWITCHES = [8, 9, 10, 11, 12];

const items = (active: number) =>
  Array.from({ length: 20 }, (_, i) => ({
    id: `d${i}`,
    icon: <span />,
    label: `Dashboard ${i}`,
    isActive: i === active,
    onClick: () => {},
  }));

function insideStrip(container: HTMLElement, id: string): boolean {
  const bar = container.querySelector('[data-slot="dock-bar"]')?.getBoundingClientRect();
  const item = container.querySelector(`[data-dock-id="${id}"]`)?.getBoundingClientRect();
  return !!bar && !!item && item.left >= bar.left - 1 && item.right <= bar.right + 1;
}

const layouts = async () => {
  const { metrics } = (await cdp().send("Performance.getMetrics")) as {
    metrics: { name: string; value: number }[];
  };
  return metrics.find((m) => m.name === "LayoutCount")?.value ?? 0;
};

describe("the dock turns to its active item", () => {
  it("shows the item a switch made active, reading no layout while each switch writes", async () => {
    await cdp().send("Performance.enable");
    const [active, setActive] = createSignal(0);
    const [width, setWidth] = createSignal(10);
    const { container } = render(() => (
      <div style={{ width: `${OVERFLOWING_BOX}px` }}>
        <div style={{ width: `${width()}px`, height: "4px" }} />
        <Dock items={items(active())} />
      </div>
    ));
    await settle();
    expect(insideStrip(container, "d12")).toBe(false);

    const before = await layouts();
    for (const next of SWITCHES) {
      setWidth(next);
      setActive(next);
      flush();
    }
    const during = await layouts();

    await expect.poll(() => insideStrip(container, "d12")).toBe(true);
    expect(during - before).toBeLessThan(SWITCHES.length);
  });
});
