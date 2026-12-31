import { cleanup, render } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";
import { findTarget, runSteps, scenarioScope } from "../../dev/harness/steps";
import type { Step } from "../../dev/harness/types";
import { Chip, ChipAdd } from "../../src/solid";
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
    expect(remove.getBoundingClientRect().width).toBeGreaterThanOrEqual(44);
    expect(
      remove.closest("[data-slot=chip]")?.getBoundingClientRect().height,
    ).toBeGreaterThanOrEqual(44);
    expect(field().closest("label")?.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
  });

  it("C6 an answer that comes later empties the field only when it is yes", async () => {
    const answers: ((ok: boolean) => void)[] = [];
    render(() => (
      <ChipAdd
        label="Add"
        aria-label="New address"
        onAdd={() => new Promise<boolean>((answer) => answers.push(answer))}
      />
    ));
    const run = (...steps: Step[]) => runSteps(scenarioScope, steps, input, settle);
    const field = () =>
      findTarget(scenarioScope(), { role: "textbox", name: "New address" }) as HTMLInputElement;
    await run(
      { press: { role: "textbox", name: "New address" } },
      { type: "cabin" },
      { key: "Enter" },
    );
    expect(field().value).toBe("cabin");
    expect(field().getAttribute("aria-busy")).toBe("true");
    answers[0]?.(false);
    await settle();
    expect(field().value).toBe("cabin");
    expect(field().getAttribute("aria-busy")).toBeNull();
    await run({ key: "Enter" });
    answers[1]?.(true);
    await settle();
    expect(field().value).toBe("");
  });

  it("C7 while busy, the remove press and Enter do nothing and focus stays", async () => {
    const [busy, setBusy] = createSignal(false);
    const removed: string[] = [];
    const added: string[] = [];
    render(() => (
      <div>
        <Chip busy={busy()} onRemove={() => removed.push("home")} removeLabel="Remove home">
          home
        </Chip>
        <ChipAdd
          busy={busy()}
          label="Add"
          aria-label="New address"
          onAdd={(next) => {
            added.push(next);
            return true;
          }}
        />
      </div>
    ));
    const run = (...steps: Step[]) => runSteps(scenarioScope, steps, input, settle);
    await run({ press: { role: "textbox", name: "New address" } }, { type: "cabin" });
    setBusy(true);
    await settle();
    await run({ key: "Enter" });
    const field = findTarget(scenarioScope(), { role: "textbox", name: "New address" });
    expect(added).toEqual([]);
    expect((field as HTMLInputElement).value).toBe("cabin");
    await run({ press: { role: "button", name: "Remove home" } });
    expect(removed).toEqual([]);
    expect(focusedElement()).toBe(
      findTarget(scenarioScope(), { role: "button", name: "Remove home" }),
    );
    setBusy(false);
    await settle();
    await run({ press: { role: "textbox", name: "New address" } }, { key: "Enter" });
    expect(added).toEqual(["cabin"]);
  });

  it("C8 a rejected answer keeps the text, as no does", async () => {
    const refusals: ((reason: Error) => void)[] = [];
    render(() => (
      <ChipAdd
        label="Add"
        aria-label="New address"
        onAdd={() => new Promise<boolean>((_, refuse) => refusals.push(refuse))}
      />
    ));
    const run = (...steps: Step[]) => runSteps(scenarioScope, steps, input, settle);
    const field = () =>
      findTarget(scenarioScope(), { role: "textbox", name: "New address" }) as HTMLInputElement;
    await run(
      { press: { role: "textbox", name: "New address" } },
      { type: "cabin" },
      { key: "Enter" },
    );
    refusals[0]?.(new Error("refused"));
    await settle();
    expect(field().value).toBe("cabin");
    expect(field().getAttribute("aria-busy")).toBeNull();
  });

  it("C9 Escape while an answer is on its way keeps the text and the focus", async () => {
    const answers: ((ok: boolean) => void)[] = [];
    render(() => (
      <ChipAdd
        label="Add"
        aria-label="New address"
        onAdd={() => new Promise<boolean>((answer) => answers.push(answer))}
      />
    ));
    const run = (...steps: Step[]) => runSteps(scenarioScope, steps, input, settle);
    const field = () =>
      findTarget(scenarioScope(), { role: "textbox", name: "New address" }) as HTMLInputElement;
    await run(
      { press: { role: "textbox", name: "New address" } },
      { type: "cabin" },
      { key: "Enter" },
      { key: "Escape" },
    );
    expect(field().value).toBe("cabin");
    expect(focusedElement()).toBe(field());
    answers[0]?.(false);
    await settle();
    expect(field().value).toBe("cabin");
  });

  it("C10 a chip that is a button runs its press once", async () => {
    const { run, out, scope } = await mount("choice");
    const word = findTarget(scope(), { role: "button", name: "Light" }).getAttribute("data-word");
    expect(word).toBe("light");
    await run({ press: { role: "button", name: "Media" } });
    expect(out()).toBe("Media");
  });

  it("C11 says it is pressed only where it is one of a choice", async () => {
    const { scope } = await mount("choice");
    const pressed = (name: string) =>
      findTarget(scope(), { role: "button", name }).getAttribute("aria-pressed");
    expect(pressed("All")).toBe("true");
    expect(pressed("Media")).toBe("false");
    expect(pressed("Light")).toBeNull();
  });

  it("C12 is drawn small and takes a press just outside its box", async () => {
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
