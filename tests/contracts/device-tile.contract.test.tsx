import { cleanup } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { findTarget, runSteps } from "../../dev/harness/steps";
import type { Step } from "../../dev/harness/types";
import { input } from "../harness/input";
import { mountScenario, settle } from "../harness/mount";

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
});
