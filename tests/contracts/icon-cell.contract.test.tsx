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

  it("C5 a dashed cell is the press that adds, named by its label", async () => {
    const { run, out, scope } = await mount("update");
    const add = findTarget(scope(), { role: "button", name: "Add widget" });
    expect(add.closest("[data-slot=icon-cell]")?.hasAttribute("data-dashed")).toBe(true);
    await run({ press: { role: "button", name: "Add widget" } });
    expect(out()).toBe("10");
  });
});
