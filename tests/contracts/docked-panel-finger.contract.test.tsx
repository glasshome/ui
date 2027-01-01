import { cleanup, render } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { afterEach, describe, expect, it, onTestFinished, vi } from "vitest";
import { commands } from "vitest/browser";
import { DockedPanel, DockedPanelBody } from "../../src/solid";
import { useFakeTime } from "../../src/testing/index.js";
import { MOTION_EXIT_MS } from "../../src/lib/motion-classes.js";
import { settle } from "../harness/mount";
import { setViewportWidth } from "../viewport.js";

afterEach(cleanup);

describe("DockedPanel under a finger", () => {
  /** A panel on a phone that a swipe down closes; `away` counts the closes asked for. */
  async function swiped(options: { width?: number; stays?: boolean } = {}) {
    await setViewportWidth(options.width ?? 390);
    onTestFinished(() => setViewportWidth(1024));
    const [open, setOpen] = createSignal(true);
    const seen = { away: 0 };
    render(() => (
      <DockedPanel
        open={open()}
        aria-label="Library"
        onSwipeAway={() => {
          seen.away += 1;
          if (!options.stays) setOpen(false);
        }}
      >
        <DockedPanelBody>
          <div style={{ "min-height": "3000px" }}>A long list</div>
        </DockedPanelBody>
      </DockedPanel>
    ));
    await settle();
    const find = () => document.querySelector<HTMLElement>("[data-slot=docked-panel]");
    const rest = find()?.getBoundingClientRect() ?? new DOMRect();
    const x = rest.left + rest.width / 2;
    const from = rest.top + 60;
    return {
      seen,
      find,
      below: () => Math.round((find()?.getBoundingClientRect().top ?? 0) - rest.top),
      touch: (action: "down" | "move" | "up", by: number) => commands.touch(action, x, from + by),
    };
  }

  it("DP16 a swipe down takes the sheet with it and closes it once it has left", async () => {
    const { seen, find, below, touch } = await swiped();
    await touch("down", 0);
    await touch("move", 20);
    await touch("move", 260);
    expect(below()).toBe(260);
    expect(seen.away).toBe(0);
    await touch("up", 260);
    await settle();
    expect(seen.away).toBe(1);
    expect(find()).toBeNull();
  });

  it("DP17 let go near its place, or kept by its owner, the sheet comes back to it", async () => {
    const { seen, below, touch } = await swiped({ stays: true });
    await touch("down", 0);
    await touch("move", 20);
    await touch("move", 24);
    await touch("move", 24);
    await touch("move", 0);
    await touch("up", 0);
    await settle();
    expect([seen.away, below()]).toEqual([0, 0]);
    await touch("down", 0);
    await touch("move", 20);
    await touch("move", 260);
    await touch("up", 260);
    await settle();
    expect([seen.away, below()]).toEqual([1, 0]);
  });

  it("DP18 a list that has scrolled takes the swipe, and so does nothing while it is docked", async () => {
    const sheet = await swiped({ stays: true });
    sheet.find()?.querySelector("[data-slot=docked-panel-body]")?.scrollTo(0, 400);
    await settle();
    await sheet.touch("down", 0);
    await sheet.touch("move", 20);
    await sheet.touch("move", 260);
    expect(sheet.below()).toBe(0);
    await sheet.touch("up", 260);
    cleanup();
    const docked = await swiped({ width: 1024 });
    await docked.touch("down", 0);
    await docked.touch("move", 20);
    await docked.touch("move", 260);
    expect(docked.below()).toBe(0);
    await docked.touch("up", 260);
    await settle();
    expect([sheet.seen.away, docked.seen.away]).toEqual([0, 0]);
  });

  it("DP19 let go in its place and taken again at once, the sheet stays with the finger", async () => {
    const { below, touch } = await swiped({ stays: true });
    useFakeTime({ toFake: ["setTimeout", "clearTimeout"] });
    await touch("down", 0);
    await touch("move", 20);
    await touch("move", 0);
    await touch("up", 0);
    await touch("down", 0);
    await touch("move", 20);
    await touch("move", 260);
    await vi.advanceTimersByTimeAsync(MOTION_EXIT_MS.sheet);
    await settle();
    expect(below()).toBe(260);
    await touch("up", 260);
  });
});
