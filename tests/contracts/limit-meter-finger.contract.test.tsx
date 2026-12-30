import { render } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { describe, expect, it } from "vitest";
import { commands } from "vitest/browser";
import { LimitMeter } from "../../src/solid/limit-meter.js";
import { settle } from "../harness/mount";

type Point = { x: number; y: number };

function mount() {
  const calls: number[] = [];
  const [limit, setLimit] = createSignal(60);
  render(() => (
    <div data-testid="page" class="h-[400px] w-[340px] overflow-y-auto">
      <div class="px-6 py-[180px]">
        <LimitMeter
          label="Files"
          used={35}
          limit={limit()}
          max={100}
          limitLabel="Limit"
          maxLabel="Max"
          step={5}
          format={(n) => `${n} GB`}
          onLimit={(n) => {
            calls.push(n);
            setLimit(n);
          }}
        />
      </div>
      <div class="h-[1200px]" />
    </div>
  ));
  const part = (slot: string) => {
    const found = document.querySelector<HTMLElement>(`[data-slot="${slot}"]`);
    if (!found) throw new Error(`no ${slot}`);
    return found;
  };
  const handle = () => part("limit-meter-limit");
  const onHandle = (): Point => {
    const box = handle().getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  };
  const onTrack = (): Point => {
    const box = part("limit-meter-track").getBoundingClientRect();
    return { x: box.left + box.width * 0.2, y: box.top + box.height / 2 };
  };
  const scrolled = () => document.querySelector('[data-testid="page"]')?.scrollTop ?? 0;
  const shown = () => Number(handle().getAttribute("aria-valuenow"));
  const scale = () => part("limit-meter-track").offsetWidth - handle().offsetWidth;
  return { calls, onHandle, onTrack, scrolled, shown, scale };
}

const MOVES = 8;

async function slide(from: Point, by: Point) {
  await commands.touch("down", from.x, from.y);
  for (let i = 1; i <= MOVES; i++)
    await commands.touch("move", from.x + (by.x * i) / MOVES, from.y + (by.y * i) / MOVES);
}

async function swipe(from: Point, by: Point) {
  await slide(from, by);
  await commands.touch("up", from.x + by.x, from.y + by.y);
  await settle();
}

describe("LimitMeter contract, touch", () => {
  for (const start of ["onTrack", "onHandle"] as const)
    it(`LM14 a swipe up that starts ${start} scrolls the page and writes nothing`, async () => {
      const meter = mount();
      await swipe(meter[start](), { x: 4, y: -140 });
      await expect.poll(meter.scrolled).toBeGreaterThan(40);
      expect(meter.calls).toEqual([]);
      expect(meter.shown()).toBe(60);
    });

  for (const start of ["onTrack", "onHandle"] as const)
    it(`LM15 a tap ${start} changes nothing`, async () => {
      const meter = mount();
      const at = meter[start]();
      await commands.touch("down", at.x, at.y);
      await commands.touch("up", at.x, at.y);
      await settle();
      expect(meter.calls).toEqual([]);
      expect(meter.shown()).toBe(60);
    });

  it("LM16 a sideways slide moves the limit from the handle only, and writes once", async () => {
    const meter = mount();
    await swipe(meter.onTrack(), { x: meter.scale() * 0.3, y: 0 });
    expect(meter.calls).toEqual([]);
    expect(meter.shown()).toBe(60);
    await slide(meter.onHandle(), { x: meter.scale() * 0.3, y: 0 });
    await settle();
    expect(meter.calls).toEqual([]);
    expect(meter.shown()).toBeGreaterThan(75);
    await commands.touch("up", 0, 0);
    await settle();
    expect(meter.calls).toEqual([meter.shown()]);
  });

  it("LM17 a cancelled drag puts the limit back and writes nothing, and the next one works", async () => {
    const meter = mount();
    await slide(meter.onHandle(), { x: meter.scale() * 0.3, y: 0 });
    await settle();
    expect(meter.shown()).toBeGreaterThan(75);
    await commands.touch("cancel", 0, 0);
    await settle();
    expect(meter.shown()).toBe(60);
    expect(meter.calls).toEqual([]);
    await swipe(meter.onHandle(), { x: -meter.scale() * 0.3, y: 0 });
    expect(meter.calls).toHaveLength(1);
    expect(meter.shown()).toBeLessThan(45);
  });
});
