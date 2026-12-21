import { cleanup } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { findTarget, runSteps } from "../../dev/harness/steps";
import type { Step } from "../../dev/harness/types";
import { input } from "../harness/input";
import { mountScenario, settle } from "../harness/mount";

afterEach(cleanup);

async function mount(id: string) {
  const { scope } = await mountScenario("Face", id);
  const run = (...steps: Step[]) => runSteps(scope, steps, input, settle);
  const out = () => document.querySelector("[data-out]")?.textContent;
  return { scope, run, out };
}

describe("Face contract", () => {
  it("F1 a face without onPress has no button and a dashed one is aria-hidden", async () => {
    await mount("default");
    expect(document.querySelector("button")).toBeNull();
    expect(document.querySelector('[data-slot="face"][aria-hidden="true"]')).not.toBeNull();
  });

  it("F2 onPress makes one button named by name that runs by pointer and by Enter", async () => {
    const { run, out, scope } = await mount("press");
    expect(findTarget(scope(), { role: "button", name: "Maya" })).toBeTruthy();
    await run({ press: { role: "button", name: "Maya" } });
    expect(out()).toBe("1");
    await run({ key: "Enter" });
    expect(out()).toBe("2");
  });

  it("F3 an image fills the disc once it loads and the mark stays over it", async () => {
    await mount("picture");
    expect(document.querySelector('[data-slot="avatar-image"]')).not.toBeNull();
    expect(document.querySelector('[data-slot="face-mark"][data-mark="crown"]')).not.toBeNull();
  });

  it("F4 a dashed face with onPress is one button named by name", async () => {
    const { run, out } = await mount("add");
    expect(document.querySelectorAll("button")).toHaveLength(1);
    await run({ press: { role: "button", name: "Add person" } });
    expect(out()).toBe("1");
  });

  it("F5 faces with overlap each start inside the one before, the first at the row's edge", async () => {
    await mount("stack");
    const stack = document.querySelector<HTMLElement>("[data-stack]");
    const faces = [...(stack?.children ?? [])].map((el) => el.getBoundingClientRect());
    const [first, second, third] = faces;
    if (!first || !second || !third) throw new Error("expected three faces in the stack");
    expect(first.left).toBe(stack?.getBoundingClientRect().left);
    expect(second.left).toBeLessThan(first.right);
    expect(third.left).toBeLessThan(second.right);
  });
});
