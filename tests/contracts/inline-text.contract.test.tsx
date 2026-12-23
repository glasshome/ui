import { cleanup } from "@solidjs/testing-library";
import { userEvent } from "vitest/browser";
import { afterEach, describe, expect, it } from "vitest";
import { findTarget, runSteps } from "../../dev/harness/steps";
import type { Step } from "../../dev/harness/types";
import { input } from "../harness/input";
import { focusedElement, mountScenario, settle } from "../harness/mount";

afterEach(cleanup);

async function mount(id: string) {
  const { scope } = await mountScenario("InlineText", id);
  const run = (...steps: Step[]) => runSteps(scope, steps, input, settle);
  const field = () =>
    findTarget(scope(), { role: "textbox", name: "Your name" }) as HTMLInputElement;
  const out = () => document.querySelector("[data-out]")?.textContent;
  return { run, field, out };
}

describe("InlineText contract", () => {
  it("N1 Enter keeps the trimmed text once and leaves the field", async () => {
    const { run, field, out } = await mount("default");
    await run(
      { press: { role: "textbox", name: "Your name" } },
      { type: " K  " },
      { key: "Enter" },
    );
    expect(out()).toBe("Samira K|1");
    expect(field().value).toBe("Samira K");
    expect(focusedElement()).not.toBe(field());
    await run({ press: { role: "textbox", name: "Your name" } }, { key: "Tab" });
    expect(out()).toBe("Samira K|1");
  });

  it("N2 Escape puts the value back and leaves the field", async () => {
    const { run, field, out } = await mount("escape");
    await run({ press: { role: "textbox", name: "Your name" } }, { type: " K" }, { key: "Escape" });
    expect(field().value).toBe("Samira");
    expect(out()).toBe("Samira|0");
    expect(focusedElement()).not.toBe(field());
  });

  it("N3 an emptied field puts the value back on blur", async () => {
    const { run, field, out } = await mount("default");
    await run({ press: { role: "textbox", name: "Your name" } });
    await userEvent.keyboard("{Control>}a{/Control}{Backspace}");
    expect(field().value).toBe("");
    await run({ key: "Tab" });
    expect(field().value).toBe("Samira");
    expect(out()).toBe("Samira|0");
  });

  it("N4 the field is a full touch target", async () => {
    const { field } = await mount("default");
    expect(field().getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
  });

  it("N5 a text longer than the field fades out at its end, and is whole while edited", async () => {
    const { run, field } = await mount("default");
    expect(getComputedStyle(field()).maskImage).toContain("calc(100% - 24px)");
    await run({ press: { role: "textbox", name: "Your name" } });
    expect(getComputedStyle(field()).maskImage).not.toContain("calc(100% - 24px)");
  });
});
