import { cleanup, render } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";
import { findTarget, runSteps, scenarioScope } from "../../dev/harness/steps";
import type { Step } from "../../dev/harness/types";
import { DeviceTile } from "../../src/solid";
import { input } from "../harness/input";
import { focusedElement, mountScenario, settle } from "../harness/mount";

afterEach(cleanup);

async function mount(id: string) {
  const { scope } = await mountScenario("DeviceTile", id);
  const run = (...steps: Step[]) => runSteps(scope, steps, input, settle);
  const out = () => document.querySelector("[data-out]")?.textContent;
  return { scope, run, out };
}

describe("DeviceTile contract", () => {
  it("D1 a device without waiting has no button and marks its shape", async () => {
    await mount("default");
    expect(document.querySelector("button")).toBeNull();
    const shapes = [...document.querySelectorAll('[data-slot="device-tile-shape"]')];
    expect(shapes.map((s) => s.getAttribute("data-shape"))).toEqual(["phone", "tablet", "desk"]);
  });

  it("D2 a waiting device offers allow and refuse by name, by pointer and by Enter", async () => {
    const { run, out, scope } = await mount("waiting");
    expect(findTarget(scope(), { role: "button", name: "Refuse" })).toBeTruthy();
    await run({ press: { role: "button", name: "Let in" } });
    expect(out()).toBe("allowed");
    cleanup();
    const again = await mount("waiting");
    await again.run({ key: "Tab" }, { key: "Enter" });
    expect(again.out()).toBe("allowed");
  });

  it("D3 a pressable device is one button named by its press label, by pointer and by Enter", async () => {
    const { run, out } = await mount("pressable");
    await run({ press: { role: "button", name: "Sign out Desk" } });
    expect(out()).toBe("1");
    cleanup();
    const again = await mount("pressable");
    await again.run({ key: "Tab" }, { key: "Enter" });
    expect(again.out()).toBe("1");
  });

  it("D4 each waiting press is at least 44px square, and the waiting shape pulses where a current one does not", async () => {
    const { scope } = await mount("waiting");
    for (const name of ["Let in", "Refuse"]) {
      const box = findTarget(scope(), { role: "button", name }).getBoundingClientRect();
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
    expect(document.querySelector('[data-slot="device-tile-pulse"]')).not.toBeNull();
    cleanup();
    await mount("default");
    expect(document.querySelector('[data-slot="device-tile-pulse"]')).toBeNull();
  });

  it("D5 while busy, let in and refuse do nothing and focus stays", async () => {
    const [busy, setBusy] = createSignal(true);
    const pressed: string[] = [];
    render(() => (
      <DeviceTile
        name="Guest phone"
        shape="phone"
        waiting={{
          onAllow: () => pressed.push("allow"),
          onRefuse: () => pressed.push("refuse"),
          allowLabel: "Let in",
          refuseLabel: "Refuse",
          busy: busy(),
        }}
      />
    ));
    const run = (...steps: Step[]) => runSteps(scenarioScope, steps, input, settle);
    const refuse = () => findTarget(scenarioScope(), { role: "button", name: "Refuse" });
    expect(refuse().getAttribute("aria-busy")).toBe("true");
    await run(
      { press: { role: "button", name: "Refuse" } },
      { press: { role: "button", name: "Let in" } },
    );
    expect(pressed).toEqual([]);
    expect(focusedElement()).toBe(findTarget(scenarioScope(), { role: "button", name: "Let in" }));
    setBusy(false);
    await settle();
    expect(refuse().getAttribute("aria-busy")).toBeNull();
    await run({ press: { role: "button", name: "Refuse" } });
    expect(pressed).toEqual(["refuse"]);
  });

  it("D6 a dashed tile is one button named by its press label, with no picture", async () => {
    const { run, out, scope } = await mount("add");
    expect(findAllButtons()).toHaveLength(1);
    expect(
      document.querySelector('[data-slot="device-tile-shape"]')?.hasAttribute("data-dashed"),
    ).toBe(true);
    await run({ press: { role: "button", name: "Connect a device" } });
    expect(out()).toBe("1");
    expect(findTarget(scope(), { role: "button", name: "Connect a device" })).toBeTruthy();
  });
});

const findAllButtons = () => [...document.querySelectorAll("button")];
