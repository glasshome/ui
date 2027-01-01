import { cleanup } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { findTarget, runSteps } from "../../dev/harness/steps";
import type { Step } from "../../dev/harness/types";
import { input } from "../harness/input";
import { mountScenario, settle } from "../harness/mount";

afterEach(cleanup);

async function mount(id: string) {
  const { scope } = await mountScenario("ChipButton", id);
  const run = (...steps: Step[]) => runSteps(scope, steps, input, settle);
  const out = () => document.querySelector("[data-out]")?.textContent;
  return { run, out, scope };
}

describe("ChipButton contract", () => {
  it("C1 a chip that is a button runs its press once", async () => {
    const { run, out, scope } = await mount("choice");
    const word = findTarget(scope(), { role: "button", name: "Light" }).getAttribute("data-word");
    expect(word).toBe("light");
    await run({ press: { role: "button", name: "Media" } });
    expect(out()).toBe("Media");
  });

  it("C2 says it is pressed only where it is one of a choice", async () => {
    const { run, scope } = await mount("choice");
    const pressed = (name: string) =>
      findTarget(scope(), { role: "button", name }).getAttribute("aria-pressed");
    expect(pressed("All")).toBe("true");
    expect(pressed("Media")).toBe("false");
    expect(pressed("Light")).toBeNull();
    await run({ press: { role: "button", name: "Media" } });
    expect(pressed("All")).toBe("false");
    expect(pressed("Media")).toBe("true");
  });

  it("C3 is drawn small and takes a press just outside its box", async () => {
    const { run, out, scope } = await mount("choice");
    const box = findTarget(scope(), { role: "button", name: "Media" }).getBoundingClientRect();
    expect(box.height).toBeLessThan(40);
    const x = box.x + box.width / 2;
    await run({ pressAt: { x, y: box.top - 3 } });
    expect(out()).toBe("Media");
    await run({ press: { role: "button", name: "Climate" } });
    await run({ pressAt: { x, y: box.bottom + 3 } });
    expect(out()).toBe("Media");
  });
});
