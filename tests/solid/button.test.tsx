import { cleanup, render } from "@solidjs/testing-library";
import { createSignal, flush } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { buttonVariants } from "../../src/lib/button-variants.js";
import { Button, ButtonWell } from "../../src/solid/button.js";

afterEach(cleanup);

describe("Button xl", () => {
  it("is a tall pill that lays out a well and two text lines", () => {
    const view = render(() => (
      <Button size="xl">
        <ButtonWell icon="lucide:download" />
        <span>Install GlassHome</span>
      </Button>
    ));
    const cls = view.getByRole("button").className;
    expect(cls).toContain("h-[72px]");
    expect(cls).toContain("rounded-full");
    expect(cls).toContain("text-left");
  });

  it("renders the well as its own slot", () => {
    const { container } = render(() => (
      <Button size="xl">
        <ButtonWell icon="lucide:download" />
        Go
      </Button>
    ));
    const well = container.querySelector('[data-slot="button-well"]');
    expect(well).not.toBeNull();
    expect(well?.className).toContain("rounded-full");
  });

  it.each([
    ["sized by its label", undefined],
    ["stretched to its row", "w-full"],
  ])("keeps a label too long for its row inside the pill when %s", (_, stretch) => {
    const { container } = render(() => (
      <div style={{ width: "240px" }}>
        <Button size="xl" class={stretch}>
          <ButtonWell icon="lucide:download" />
          <span>Rejoindre la conversation de la communauté</span>
        </Button>
      </div>
    ));
    const rect = (selector: string) =>
      container.querySelector(selector)?.getBoundingClientRect() ?? new DOMRect();
    const label = document.createRange();
    label.selectNodeContents(container.querySelector("button > span:last-child") ?? container);
    const past = (inner: DOMRect, outer: DOMRect) =>
      Math.max(
        outer.left - inner.left,
        inner.right - outer.right,
        outer.top - inner.top,
        inner.bottom - outer.bottom,
      );
    const pill = rect("button");
    expect(past(pill, rect("div"))).toBeLessThanOrEqual(0);
    expect(past(rect('[data-slot="button-well"]'), pill)).toBeLessThanOrEqual(0);
    expect(past(label.getBoundingClientRect(), pill)).toBeLessThanOrEqual(0);
    expect(label.getClientRects().length).toBeGreaterThan(1);
  });
});

describe("filled buttons are lit", () => {
  it.each(["default", "secondary", "destructive"] as const)(
    "%s carries its tone at strength and full-contrast text",
    (variant) => {
      const cls = buttonVariants({ variant });
      expect(cls).toContain("[--glass-text:0%]");
      expect(cls).toContain("[--glass-wash:55%]");
      expect(cls).toContain("dark:[--glass-wash:62%]");
      expect(cls).not.toMatch(/text-white|shadow-\[/);
    },
  );

  it("leaves outline and ghost quiet", () => {
    expect(buttonVariants({ variant: "outline" })).not.toContain("--glass-wash:55%");
    expect(buttonVariants({ variant: "ghost" })).not.toContain("--glass-wash");
  });
});

describe("Button busy", () => {
  it("keeps the focus it holds when its work starts", async () => {
    const [busy, setBusy] = createSignal(false);
    const view = render(() => <Button busy={busy()}>Upload</Button>);
    const button = view.getByRole("button");
    button.focus();
    setBusy(true);
    await Promise.resolve();
    expect(document.activeElement).toBe(button);
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect(button.getAttribute("aria-disabled")).toBe("true");
  });

  it("ignores a press while busy and answers one after", () => {
    const [busy, setBusy] = createSignal(true);
    const onClick = vi.fn();
    const view = render(() => (
      <Button busy={busy()} onClick={onClick}>
        Save
      </Button>
    ));
    view.getByRole("button").click();
    expect(onClick).not.toHaveBeenCalled();
    setBusy(false);
    flush();
    view.getByRole("button").click();
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("does not submit its form while busy", () => {
    const onSubmit = vi.fn((e: SubmitEvent) => e.preventDefault());
    const view = render(() => (
      <form onSubmit={onSubmit}>
        <Button type="submit" busy>
          Save
        </Button>
      </form>
    ));
    view.getByRole("button").click();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe("Button size scale", () => {
  it("the middle step is md and is the default", () => {
    expect(buttonVariants({ size: "md" })).toBe(buttonVariants());
  });
});

describe("Button current", () => {
  it("keeps the focus it holds when it becomes the choice in effect", async () => {
    const [current, setCurrent] = createSignal(false);
    const view = render(() => <Button current={current()}>Use</Button>);
    const button = view.getByRole("button");
    button.focus();
    setCurrent(true);
    await Promise.resolve();
    expect(document.activeElement).toBe(button);
    expect(button.getAttribute("aria-current")).toBe("true");
    expect(button.getAttribute("aria-disabled")).toBe("true");
    expect(button.hasAttribute("aria-busy")).toBe(false);
    expect(button.hasAttribute("disabled")).toBe(false);
  });

  it("ignores a press while current and answers one after", () => {
    const [current, setCurrent] = createSignal(true);
    const onClick = vi.fn();
    const view = render(() => (
      <Button current={current()} onClick={onClick}>
        Use
      </Button>
    ));
    view.getByRole("button").click();
    expect(onClick).not.toHaveBeenCalled();
    setCurrent(false);
    flush();
    view.getByRole("button").click();
    expect(onClick).toHaveBeenCalledOnce();
  });
});
