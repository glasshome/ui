import { cleanup } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { findTarget, runSteps } from "../../dev/harness/steps";
import type { Step } from "../../dev/harness/types";
import { input } from "../harness/input";
import { mountScenario, settle } from "../harness/mount";

afterEach(cleanup);

async function mount(id: string) {
  const { scope } = await mountScenario("IconTile", id);
  const run = (...steps: Step[]) => runSteps(scope, steps, input, settle);
  const out = () => document.querySelector("[data-out]")?.textContent;
  return { scope, run, out };
}

describe("IconTile contract", () => {
  it("I1 a pressable tile is one button named by its label and follows on", async () => {
    const { run, scope } = await mount("default");
    const pressed = (name: string) =>
      findTarget(scope(), { role: "button", name }).getAttribute("aria-pressed");
    expect(pressed("See")).toBe("true");
    expect(pressed("Control")).toBe("false");
    await run({ press: { role: "button", name: "Control" } });
    expect(pressed("Control")).toBe("true");
    expect(pressed("See")).toBe("false");
  });

  it("I2 a play mark keeps one button named by the label", async () => {
    const { run, out } = await mount("play");
    expect(document.querySelectorAll("button")).toHaveLength(1);
    await run({ press: { role: "button", name: "Guides" } });
    expect(out()).toBe("1");
    await run({ key: "Enter" });
    expect(out()).toBe("2");
  });
});
