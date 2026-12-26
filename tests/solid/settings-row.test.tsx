import { cleanup, render } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";
import { TierBadge } from "../../src/solid/badge.js";
import { ActionRow, SwitchRow } from "../../src/solid/settings-row.js";
import { press } from "../press.js";

afterEach(cleanup);

function toggle(container: HTMLElement) {
  const found = container.querySelector<HTMLElement>('[data-slot="switch"]');
  if (!found) throw new Error("switch row rendered no switch");
  return found;
}

describe("SwitchRow", () => {
  it("renders the description as a muted line under the label", () => {
    const { container } = render(() => (
      <SwitchRow
        label="Weekly digest"
        description="One summary of everything that happened at home."
        checked={false}
        onChange={() => {}}
      />
    ));

    const description = container.querySelector<HTMLElement>('[data-slot="field-description"]');
    expect(description?.textContent).toBe("One summary of everything that happened at home.");
    expect(description?.className).toContain("text-muted-foreground");
  });

  it("omits the description line when none is given", () => {
    const { container } = render(() => (
      <SwitchRow label="Show in Dock" checked onChange={() => {}} />
    ));

    expect(container.querySelector('[data-slot="field-description"]')).toBeNull();
  });

  it("only wraps in FieldContent when there is a description, so bare rows stay centred", () => {
    const bare = render(() => <SwitchRow label="Show in Dock" checked onChange={() => {}} />);
    expect(
      bare.container.querySelector('[data-slot="field"] > [data-slot="field-content"]'),
    ).toBeNull();

    const described = render(() => (
      <SwitchRow label="Weekly digest" description="Every Monday." checked onChange={() => {}} />
    ));
    expect(
      described.container.querySelector('[data-slot="field"] > [data-slot="field-content"]'),
    ).not.toBeNull();
  });

  it("names the switch by its label", () => {
    const { container } = render(() => (
      <SwitchRow label="Show in Dock" checked onChange={() => {}} />
    ));

    expect(toggle(container).getAttribute("aria-label")).toBe("Show in Dock");
  });

  for (const [given, props] of [
    ["both lines", { description: "Every Monday.", reason: "You need Pro" }],
    ["the description", { description: "Every Monday." }],
    ["the reason", { reason: "You need Pro" }],
    ["nothing", {}],
  ] as const)
    it(`a screen reader hears ${given} with the switch`, () => {
      const { container } = render(() => (
        <SwitchRow label="Weekly digest" {...props} checked onChange={() => {}} />
      ));
      const ids = toggle(container).getAttribute("aria-describedby")?.split(" ") ?? [];
      expect(ids.map((id) => document.getElementById(id)?.textContent)).toEqual(
        Object.values(props),
      );
    });

  it("toggles when the label text is clicked", async () => {
    const [checked, setChecked] = createSignal(false);
    const { container } = render(() => (
      <SwitchRow
        label="Weekly digest"
        description="Every Monday."
        checked={checked()}
        onChange={setChecked}
      />
    ));

    const label = container.querySelector<HTMLLabelElement>("label");
    expect(label?.getAttribute("for")).toBe(toggle(container).id);
    await press(label as HTMLLabelElement);
    expect(checked()).toBe(true);
  });

  it("marks the row disabled and blocks the toggle", async () => {
    const [checked, setChecked] = createSignal(true);
    const { container } = render(() => (
      <SwitchRow label="Away mode" disabled checked={checked()} onChange={setChecked} />
    ));

    const row = container.querySelector<HTMLElement>('[data-slot="field"]');
    expect(row?.getAttribute("data-disabled")).toBe("true");
    expect(toggle(container).hasAttribute("disabled")).toBe(true);

    // Playwright waits for a disabled target to enable; a person presses it anyway.
    await press(toggle(container), { force: true });
    expect(checked()).toBe(true);
  });

  it("renders the badge after the label", () => {
    const { container } = render(() => (
      <SwitchRow
        label="Cloud backup"
        badge={
          <TierBadge hi="#f5d58a" lo="#c9a24a" text="#2a2208">
            Pro
          </TierBadge>
        }
        checked={false}
        onChange={() => {}}
      />
    ));

    const label = container.querySelector<HTMLElement>('[data-slot="field-label"]');
    const badge = container.querySelector<HTMLElement>('[data-slot="tier-badge"]');
    expect(badge?.textContent).toBe("Pro");
    expect(label?.compareDocumentPosition(badge as Node)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("reason greys the row and is its description", async () => {
    const [checked, setChecked] = createSignal(false);
    const { container } = render(() => (
      <SwitchRow
        label="Remote access"
        reason="Needs a Pro plan."
        checked={checked()}
        onChange={setChecked}
      />
    ));

    const row = container.querySelector<HTMLElement>('[data-slot="field"]');
    const line = container.querySelector<HTMLElement>('[data-slot="switch-row-reason"]');
    expect(line?.textContent).toBe("Needs a Pro plan.");
    expect(row?.contains(line)).toBe(true);
    expect(row?.hasAttribute("data-dimmed")).toBe(true);
    expect(toggle(container).getAttribute("aria-describedby")).toBe(line?.id);
    expect(toggle(container).hasAttribute("disabled")).toBe(false);

    await press(toggle(container));
    expect(checked()).toBe(true);
  });

  it("leaves the row undimmed without a reason", () => {
    const { container } = render(() => (
      <SwitchRow label="Show in Dock" checked onChange={() => {}} />
    ));

    expect(container.querySelector('[data-slot="field"]')?.hasAttribute("data-dimmed")).toBe(false);
    expect(toggle(container).hasAttribute("aria-describedby")).toBe(false);
  });

  it("busy keeps focus on the switch while a write is in flight", async () => {
    const [busy, setBusy] = createSignal(false);
    const { container } = render(() => (
      <SwitchRow label="Away mode" busy={busy()} checked onChange={() => setBusy(true)} />
    ));

    await press(toggle(container));
    expect(busy()).toBe(true);
    expect(document.activeElement).toBe(toggle(container));
    expect(toggle(container).getAttribute("aria-busy")).toBe("true");
    expect(toggle(container).hasAttribute("disabled")).toBe(false);
  });
});

describe("ActionRow", () => {
  it("carries the key a page finds it by", () => {
    const { container } = render(() => (
      <ActionRow label="Floor lamp" itemKey="device:1" opens onPress={() => {}} />
    ));
    expect(container.querySelector('[data-item-key="device:1"]')?.textContent).toBe("Floor lamp");
  });

  it("presses, and a reason or busy row presses nothing", async () => {
    let pressed = 0;
    const { container } = render(() => (
      <>
        <ActionRow label="Copy" onPress={() => pressed++} />
        <ActionRow
          label="Inspector"
          reason="Turn on Developer mode first."
          opens
          onPress={() => pressed++}
        />
        <ActionRow label="Copying" busy onPress={() => pressed++} />
      </>
    ));
    const [copy, inspector, copying] = [
      ...container.querySelectorAll<HTMLElement>('[data-slot="action-row"]'),
    ];
    if (!copy || !inspector || !copying) throw new Error("action rows did not render");
    await press(copy);
    await press(inspector, { force: true });
    await press(copying);
    expect(pressed).toBe(1);
    expect(inspector.getAttribute("aria-disabled")).toBe("true");
    expect(copying.getAttribute("aria-busy")).toBe("true");
    expect(inspector.textContent).toContain("Turn on Developer mode first.");
  });
});
