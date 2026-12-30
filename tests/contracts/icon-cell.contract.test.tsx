import { cleanup, render } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";
import { findTarget, runSteps } from "../../dev/harness/steps";
import type { Step } from "../../dev/harness/types";
import { IconCell } from "../../src/solid";
import { input } from "../harness/input";
import { press } from "../press";
import { mountScenario, settle } from "../harness/mount";

afterEach(cleanup);

async function mount(id: string) {
  const { scope } = await mountScenario("IconCell", id);
  const run = (...steps: Step[]) => runSteps(scope, steps, input, settle);
  const out = () => document.querySelector("[data-out]")?.textContent;
  return { scope, run, out };
}

describe("IconCell contract", () => {
  it("C1 a cell with no press has no button and its name is text", async () => {
    const view = render(() => <IconCell icon="lucide:clock" name="Clock" />);
    expect(view.container.querySelector("button")).toBeNull();
    expect(view.container.textContent).toContain("Clock");
  });

  it("C2 a ringed cell is one 44px button that runs onPress", async () => {
    const { run, out, scope } = await mount("update");
    const button = findTarget(scope(), { role: "button", name: "Update Weather" });
    expect(document.querySelectorAll('button[aria-label="Update Weather"]')).toHaveLength(1);
    expect(button.getBoundingClientRect().width).toBeGreaterThanOrEqual(44);
    expect(button.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
    await run({ press: { role: "button", name: "Update Weather" } });
    expect(out()).toBe("1");
    await run({ key: "Enter" });
    expect(out()).toBe("2");
  });

  it("C3 a busy cell fills its ring and ignores the press until busy clears", async () => {
    const [busy, setBusy] = createSignal(true);
    let presses = 0;
    const view = render(() => (
      <div class="w-20">
        <IconCell
          icon="lucide:cloud-sun"
          name="Weather"
          ring
          busy={busy()}
          pressLabel="Update Weather"
          onPress={() => presses++}
        />
      </div>
    ));
    const button = view.getByRole("button", { name: "Update Weather" });
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect(view.container.querySelector("[data-slot=icon-cell-turn]")).not.toBeNull();
    await press(button);
    expect(presses).toBe(0);
    setBusy(false);
    await settle();
    await press(button);
    expect(presses).toBe(1);
  });

  it("C6 the press that clears its own ring leaves focus in the cell, not on the body", async () => {
    const [ring, setRing] = createSignal(true);
    const view = render(() => (
      <div class="w-20">
        <IconCell
          icon="lucide:cloud-sun"
          name="Weather"
          ring={ring()}
          pressLabel={ring() ? "Update Weather" : undefined}
          onPress={() => setRing(false)}
        />
      </div>
    ));
    const button = view.getByRole("button", { name: "Update Weather" });
    button.focus();
    await press(button);
    await settle();
    expect(view.container.querySelector("button")).toBeNull();
    expect(document.activeElement).toBe(view.container.querySelector("[data-slot=icon-cell]"));
  });

  it("C4 a paused cell is marked and says its note after the name", async () => {
    const view = render(() => <IconCell icon="lucide:camera" name="Camera" paused note="paused" />);
    expect(view.container.querySelector("[data-paused]")).not.toBeNull();
    expect(view.container.textContent).toContain("Camera paused");
  });

  it("C7 a picture takes the icon's place", async () => {
    const box = (picture: boolean) => {
      const view = render(() => (
        <IconCell
          icon="lucide:clock"
          name="Clock"
          picture={picture ? <img alt="" data-testid="picture" /> : undefined}
        />
      ));
      return view.container.querySelector("[data-slot=icon-cell-picture]");
    };
    expect(box(true)?.querySelector("img")).not.toBeNull();
    expect(box(true)?.querySelector("[data-slot=icon]")).toBeNull();
    expect(box(false)?.querySelector("[data-slot=icon]")).not.toBeNull();
  });

  it("C5 a cell with a press and no ring is the press that adds, named by its label", async () => {
    const { run, out, scope } = await mount("update");
    const add = findTarget(scope(), { role: "button", name: "Add widget" });
    const cell = add.closest("[data-slot=icon-cell]");
    expect(cell?.querySelector("[data-slot=icon-cell-ring]")).toBeNull();
    await run({ press: { role: "button", name: "Add widget" } });
    expect(out()).toBe("10");
  });

  it("C8 a square cell is as high as it is wide and keeps its name inside", () => {
    for (const width of [100, 140, 180]) {
      const view = render(() => (
        <div style={{ width: `${width}px` }}>
          <IconCell icon="lucide:plus" name="Add" square pressLabel="Add" onPress={() => {}} />
        </div>
      ));
      const box = (slot: string) => {
        const found = view.container.querySelector(`[data-slot=${slot}]`);
        if (!found) throw new Error(`no ${slot}`);
        return found.getBoundingClientRect();
      };
      const cell = box("icon-cell");
      expect(cell.height).toBeCloseTo(cell.width, 0);
      expect(box("icon-cell-name").bottom).toBeLessThan(cell.bottom);
      expect(box("icon-cell-picture").height).toBeGreaterThanOrEqual(36);
      cleanup();
    }
  });

  it("C9 a long name goes on to a second line and a short one keeps one", () => {
    const lines = (name: string) => {
      const view = render(() => (
        <div style={{ width: "165px" }}>
          <IconCell icon="lucide:play" name={name} />
        </div>
      ));
      const cell = view.container.querySelector<HTMLElement>("[data-slot=icon-cell-name]");
      if (!cell) throw new Error("no name");
      const range = document.createRange();
      range.selectNodeContents(cell);
      const words = range.getBoundingClientRect();
      const box = cell.getBoundingClientRect();
      expect(words.width).toBeLessThanOrEqual(box.width + 0.5);
      expect(cell.scrollHeight).toBeLessThanOrEqual(cell.clientHeight + 1);
      const count = Math.round(words.height / Number.parseFloat(getComputedStyle(cell).lineHeight));
      cleanup();
      return count;
    };
    expect(lines("Reproductor multimedia")).toBe(2);
    expect(lines("Clock")).toBe(1);
  });
});
