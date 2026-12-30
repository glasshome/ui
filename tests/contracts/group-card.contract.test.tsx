import { cleanup } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { findTarget, runSteps } from "../../dev/harness/steps";
import type { Step } from "../../dev/harness/types";
import { input } from "../harness/input";
import { focusedElement, mountScenario, settle } from "../harness/mount";

afterEach(() => {
  cleanup();
  window.location.hash = "";
});

async function mount(id: string) {
  const { scope } = await mountScenario("GroupCard", id);
  const run = (...steps: Step[]) => runSteps(scope, steps, input, settle);
  const link = (name: string) => findTarget(scope(), { role: "link", name });
  return { scope, run, link };
}

describe("GroupCard contract", () => {
  it("GC1 one link named by the label points at href", async () => {
    const { link } = await mount("default");
    expect(link("Look").getAttribute("href")).toBe("#look");
  });

  it("GC2 current marks the link as the current page", async () => {
    const wide = await mount("wide-current");
    expect(wide.link("Home").getAttribute("aria-current")).toBe("page");
    cleanup();
    const half = await mount("default");
    expect(half.link("Look").hasAttribute("aria-current")).toBe(false);
  });

  it("GC3 a button in children takes its own press without navigating", async () => {
    const { run, scope } = await mount("controls");
    await run({ press: { role: "button", name: "Sun" } });
    expect(findTarget(scope(), { role: "button", name: "Sun" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    expect(window.location.hash).toBe("");
  });

  it("GC4 pressing the link navigates to href", async () => {
    const { run } = await mount("default");
    await run({ press: { role: "link", name: "Look" } });
    expect(window.location.hash).toBe("#look");
  });

  it("GC5 Tab reaches the link, then the button", async () => {
    const { run, link } = await mount("controls");
    await run({ key: "Tab" });
    expect(focusedElement()).toBe(link("Look"));
    await run({ key: "Tab" });
    expect(focusedElement()?.textContent).toBe("Sun");
  });

  it("GC6 the corner control takes its own press without navigating", async () => {
    const { run, scope } = await mount("live-corner");
    await run({ press: { role: "button", name: "Sun" } });
    expect(findTarget(scope(), { role: "button", name: "Sun" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    expect(window.location.hash).toBe("");
  });

  it("GC7 a live picture's control takes its own press without navigating", async () => {
    const { run, scope } = await mount("live-corner");
    await run({ press: { role: "button", name: "Copy 0" } });
    expect(findTarget(scope(), { role: "button", name: "Copy 1" })).toBeTruthy();
    expect(window.location.hash).toBe("");
  });
});
