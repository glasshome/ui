/* GroupCard: one link over a picture, with interactive parts that keep their own taps. */
import { cleanup, render, screen } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { press } from "../press.js";
import { GroupCard } from "../../src/solid/group-card.js";
import { resolveMaterial } from "../../src/tokens/material.js";

afterEach(() => {
  cleanup();
  window.location.hash = "";
});

/** The colours of the rings a card shows, whatever element or pseudo draws them. */
function rings(name: string) {
  const card = screen.getByRole("link", { name }).closest('[data-slot="group-card"]');
  if (!card) throw new Error(`no card for ${name}`);
  const styles = [card, ...card.querySelectorAll("*")].flatMap((el) =>
    [undefined, "::before", "::after"].map((pseudo) => getComputedStyle(el, pseudo)),
  );
  const shadows = styles.flatMap(({ boxShadow }) =>
    [...boxShadow.matchAll(/([a-z]+\([^)]*\)) 0px 0px 0px 3px inset/g)].map(([, colour]) => colour),
  );
  const outlines = styles
    .filter((style) => style.outlineStyle === "solid" && style.outlineWidth === "3px")
    .map((style) => style.outlineColor);
  return [...shadows, ...outlines].filter((colour) => colour !== "rgba(0, 0, 0, 0)");
}

const picture = () => <div data-testid="picture" />;

describe("GroupCard", () => {
  it("the card is one link named by its label", () => {
    render(() => <GroupCard href="#look" label="Look" picture={picture()} meta={<span>3</span>} />);
    const link = screen.getByRole("link", { name: "Look" });
    expect(link.getAttribute("href")).toBe("#look");
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });

  // test-change-ok the ring is on the link, since Chalkboard draws on the card's pseudos
  it("current sets aria-current and the ring", () => {
    render(() => (
      <>
        <GroupCard href="#a" label="Home" picture={picture()} current />
        <GroupCard href="#b" label="Look" picture={picture()} />
      </>
    ));
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: "Look" }).hasAttribute("aria-current")).toBe(false);
    expect(rings("Home")).toHaveLength(1);
    expect(rings("Look")).toHaveLength(0);
  });

  for (const preset of ["frosted", "chalk", "neon", "paper"] as const)
    it(`${preset}: open and focused each draw a ring, and both draw two`, async () => {
      const vars = resolveMaterial({ v: 1, preset }, "dynamic", "dark");
      render(() => (
        <div class="grid w-60 gap-4" style={vars}>
          <GroupCard href="#a" label="Open" picture={picture()} current />
          <GroupCard href="#b" label="Closed" picture={picture()} />
        </div>
      ));
      const [open] = rings("Open");
      expect([rings("Open").length, rings("Closed").length]).toEqual([1, 0]);

      await userEvent.keyboard("{Tab}");
      expect(document.activeElement?.textContent).toBe("Open");
      expect(rings("Open")).toHaveLength(2);
      const focus = rings("Open").find((colour) => colour !== open);
      expect(focus).toBeDefined();

      await userEvent.keyboard("{Tab}");
      expect(document.activeElement?.textContent).toBe("Closed");
      expect(rings("Open")).toEqual([open]);
      expect(rings("Closed")).toEqual([focus]);
    });

  it("a button inside children receives its own click and does not navigate", async () => {
    let taps = 0;
    render(() => (
      <GroupCard href="#look" label="Look" picture={picture()}>
        <button type="button" onClick={() => (taps += 1)}>
          Sun
        </button>
      </GroupCard>
    ));
    await press(screen.getByRole("button", { name: "Sun" }));
    expect(taps).toBe(1);
    expect(window.location.hash).toBe("");
    await press(screen.getByRole("link", { name: "Look" }));
    expect(window.location.hash).toBe("#look");
  });

  it("half is 128px tall and wide reserves a 16 by 10 picture", () => {
    render(() => (
      <>
        <GroupCard href="#a" label="Half" picture={picture()} />
        <div style={{ width: "320px" }}>
          <GroupCard href="#b" label="Wide" size="wide" picture={picture()} />
        </div>
      </>
    ));
    const card = (name: string) =>
      screen.getByRole("link", { name }).closest('[data-slot="group-card"]') as HTMLElement;
    expect(card("Half").getBoundingClientRect().height).toBe(128);
    const slot = card("Wide").querySelector('[data-slot="group-card-picture"]') as Element;
    const { width, height } = slot.getBoundingClientRect();
    expect(width / height).toBeCloseTo(1.6, 2);
  });

  it("the meta sits right of the label on the label's line", () => {
    render(() => <GroupCard href="#a" label="Look" picture={picture()} meta={<span>Dark</span>} />);
    const label = screen.getByText("Look", { selector: '[data-slot="group-card-label"]' });
    const meta = screen.getByText("Dark").getBoundingClientRect();
    expect(meta.left).toBeGreaterThan(label.getBoundingClientRect().right);
    const text = label.getBoundingClientRect();
    expect(meta.bottom).toBeLessThanOrEqual(text.bottom);
    expect(meta.top).toBeGreaterThanOrEqual(text.top);
  });

  it("the picture and controls stack above the label row without overlap", () => {
    render(() => (
      <GroupCard href="#a" label="Look" picture={picture()} meta={<span>Dark</span>}>
        <button type="button">Sun</button>
      </GroupCard>
    ));
    const rect = (el: Element) => el.getBoundingClientRect();
    const slot = (name: string) =>
      rect(
        screen.getByRole("link", { name: "Look" }).parentElement?.querySelector(name) as Element,
      );
    const picture_ = slot('[data-slot="group-card-picture"]');
    const controls = rect(screen.getByRole("button", { name: "Sun" }));
    const label = rect(screen.getByText("Look", { selector: '[data-slot="group-card-label"]' }));
    expect(picture_.bottom).toBeLessThanOrEqual(controls.top);
    expect(controls.bottom).toBeLessThanOrEqual(label.top);
    expect(picture_.height).toBeGreaterThan(0);
  });

  it("a corner control over the picture takes its own tap", async () => {
    let taps = 0;
    render(() => (
      <GroupCard
        href="#look"
        label="Look"
        size="wide"
        picture={picture()}
        corner={
          <button type="button" onClick={() => (taps += 1)}>
            Sun
          </button>
        }
      />
    ));
    const sun = screen.getByRole("button", { name: "Sun" }).getBoundingClientRect();
    const slot = document.querySelector('[data-slot="group-card-picture"]') as Element;
    const pic = slot.getBoundingClientRect();
    expect(sun.top).toBeGreaterThanOrEqual(pic.top);
    expect(sun.right).toBeLessThanOrEqual(pic.right);
    expect(sun.top - pic.top).toBeLessThan(pic.height / 2);
    await press(screen.getByRole("button", { name: "Sun" }));
    expect(taps).toBe(1);
    expect(window.location.hash).toBe("");
  });

  it("a live picture takes its own taps; a still one is part of the link", async () => {
    let taps = 0;
    const live = () => (
      <button type="button" class="size-full" onClick={() => (taps += 1)}>
        Copy
      </button>
    );
    const { unmount } = render(() => (
      <GroupCard href="#look" label="Look" size="wide" live picture={live()} />
    ));
    await press(screen.getByRole("button", { name: "Copy" }));
    expect(taps).toBe(1);
    expect(window.location.hash).toBe("");
    unmount();
    render(() => <GroupCard href="#look" label="Look" size="wide" picture={live()} />);
    const slot = document.querySelector('[data-slot="group-card-picture"]') as Element;
    const at = slot.getBoundingClientRect();
    const hit = document.elementFromPoint(at.left + at.width / 2, at.top + at.height / 2);
    expect(hit?.getAttribute("data-slot")).toBe("group-card-link");
  });
});
