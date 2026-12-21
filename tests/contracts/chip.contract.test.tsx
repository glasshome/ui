import { cleanup } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { findTarget, runSteps } from "../../dev/harness/steps";
import type { Step } from "../../dev/harness/types";
import { input } from "../harness/input";
import { focusedElement, mountScenario, settle } from "../harness/mount";

afterEach(cleanup);

async function mount(id: string) {
  const { scope } = await mountScenario("Chip", id);
  const run = (...steps: Step[]) => runSteps(scope, steps, input, settle);
  const field = () =>
    findTarget(scope(), { role: "textbox", name: "New address" }) as HTMLInputElement;
  const out = () => document.querySelector("[data-out]")?.textContent;
  return { run, field, out, scope };
}

describe("Chip contract", () => {
  it("C1 the remove press runs onRemove once", async () => {
    const { run, out } = await mount("remove");
    await run({ press: { role: "button", name: "Remove home.example.net" } });
    expect(out()).toBe("");
  });

  it("C2 Enter adds the trimmed text and empties the field", async () => {
    const { run, field, out } = await mount("add");
    await run(
      { press: { role: "textbox", name: "New address" } },
      { type: "  cabin.example.net " },
      { key: "Enter" },
    );
    expect(out()).toBe("home.example.net|cabin.example.net");
    expect(field().value).toBe("");
  });

  it("C3 a refused value stays in the field", async () => {
    const { run, field, out } = await mount("add");
    await run(
      { press: { role: "textbox", name: "New address" } },
      { type: "cabin" },
      { key: "Enter" },
    );
    expect(out()).toBe("home.example.net");
    expect(field().value).toBe("cabin");
  });

  it("C4 Escape empties the field and leaves it", async () => {
    const { run, field, out } = await mount("add");
    await run(
      { press: { role: "textbox", name: "New address" } },
      { type: "cabin" },
      { key: "Escape" },
    );
    expect(field().value).toBe("");
    expect(out()).toBe("home.example.net");
    expect(focusedElement()).not.toBe(field());
  });

  it("C5 every part is a full touch target", async () => {
    const { field, scope } = await mount("add");
    const remove = findTarget(scope(), { role: "button", name: "Remove home.example.net" });
    expect(remove.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
    expect(
      remove.closest("[data-slot=chip]")?.getBoundingClientRect().height,
    ).toBeGreaterThanOrEqual(44);
    expect(field().closest("label")?.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
  });
});
