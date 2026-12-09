import { cleanup, render } from "@solidjs/testing-library";
import { createSignal, flush } from "solid-js";
import { afterEach, describe, expect, it, onTestFinished, vi } from "vitest";
import { commands } from "vitest/browser";
import {
  BottomSheet,
  BottomSheetBody,
  BottomSheetClose,
  BottomSheetContent,
  BottomSheetOverlay,
  BottomSheetPortal,
  BottomSheetTitle,
  BottomSheetTrigger,
} from "../../src/solid/bottom-sheet/bottom-sheet.js";

afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
});

describe("BottomSheet trigger and close", () => {
  it("types the button it renders, and nothing else", () => {
    const { container } = render(() => (
      <BottomSheet>
        <BottomSheetTrigger>Open</BottomSheetTrigger>
        <BottomSheetTrigger as="a" href="#open">
          Open as link
        </BottomSheetTrigger>
        <BottomSheetClose as="a" href="#close">
          Close as link
        </BottomSheetClose>
      </BottomSheet>
    ));
    const button = container.querySelector<HTMLElement>('button[data-slot="bottom-sheet-trigger"]');
    expect(button?.getAttribute("type")).toBe("button");
    for (const link of container.querySelectorAll<HTMLElement>("a")) {
      expect(link.hasAttribute("type"), link.outerHTML).toBe(false);
    }
  });
});

describe("BottomSheet labelling", () => {
  it("names the panel from a caller's own title id", () => {
    render(() => (
      <BottomSheet open>
        <BottomSheetPortal>
          <BottomSheetContent>
            <BottomSheetTitle id="my-title">Rename</BottomSheetTitle>
          </BottomSheetContent>
        </BottomSheetPortal>
      </BottomSheet>
    ));
    const panel = document.querySelector<HTMLElement>('[data-slot="bottom-sheet-content"]');
    expect(panel?.getAttribute("aria-labelledby")).toBe("my-title");
    expect(document.getElementById("my-title")?.textContent).toBe("Rename");
  });

  it("follows a title id that changes after mount", () => {
    const [titleId, setTitleId] = createSignal("first-title");
    render(() => (
      <BottomSheet open>
        <BottomSheetPortal>
          <BottomSheetContent>
            <BottomSheetTitle id={titleId()}>Rename</BottomSheetTitle>
          </BottomSheetContent>
        </BottomSheetPortal>
      </BottomSheet>
    ));
    const panel = document.querySelector<HTMLElement>('[data-slot="bottom-sheet-content"]');
    expect(panel?.getAttribute("aria-labelledby")).toBe("first-title");
    setTitleId("second-title");
    flush();
    expect(panel?.getAttribute("aria-labelledby")).toBe("second-title");
    expect(document.querySelector('[data-slot="bottom-sheet-title"]')?.id).toBe("second-title");
  });

  it("falls back to its own generated title id", () => {
    render(() => (
      <BottomSheet open>
        <BottomSheetPortal>
          <BottomSheetContent>
            <BottomSheetTitle>Rename</BottomSheetTitle>
          </BottomSheetContent>
        </BottomSheetPortal>
      </BottomSheet>
    ));
    const panel = document.querySelector<HTMLElement>('[data-slot="bottom-sheet-content"]');
    const title = document.querySelector<HTMLElement>('[data-slot="bottom-sheet-title"]');
    expect(title?.id).not.toBe("");
    expect(panel?.getAttribute("aria-labelledby")).toBe(title?.id);
  });
});

describe("BottomSheet content style", () => {
  it("keeps the caller's style beside its own", () => {
    render(() => (
      <BottomSheet open>
        <BottomSheetPortal>
          <BottomSheetContent style={{ "--glass-tone": "red" }}>Body</BottomSheetContent>
        </BottomSheetPortal>
      </BottomSheet>
    ));
    const panel = document.querySelector<HTMLElement>('[data-slot="bottom-sheet-content"]');
    expect(panel?.style.getPropertyValue("--glass-tone")).toBe("red");
    expect(panel?.style.getPropertyValue("touch-action")).toBe("none");
  });
});

describe("BottomSheet focus trap", () => {
  it("opens once over a focused control whose focus handlers write state", () => {
    const [touched, setTouched] = createSignal(0);
    const [open, setOpen] = createSignal(false);
    render(() => (
      <>
        <button
          type="button"
          data-testid="outside"
          onFocus={() => setTouched(touched() + 1)}
          onBlur={() => setTouched(touched() + 1)}
        >
          {touched()}
        </button>
        <BottomSheet open={open()} onOpenChange={setOpen}>
          <BottomSheetPortal>
            <BottomSheetContent aria-label="Thermostat">Controls</BottomSheetContent>
          </BottomSheetPortal>
        </BottomSheet>
      </>
    ));
    document.querySelector<HTMLElement>('[data-testid="outside"]')?.focus();
    const focus = vi.spyOn(HTMLElement.prototype, "focus");
    setOpen(true);
    expect(focus.mock.calls.length).toBeLessThanOrEqual(2);
    focus.mockRestore();
  });
});

describe("BottomSheet motion", () => {
  it("settles from opening to open once nothing animates", async () => {
    render(() => (
      <BottomSheet open>
        <BottomSheetPortal>
          <BottomSheetContent aria-label="Sheet">body</BottomSheetContent>
        </BottomSheetPortal>
      </BottomSheet>
    ));
    const panel = document.querySelector<HTMLElement>('[data-slot="bottom-sheet-content"]');
    expect(panel?.getAttribute("data-state")).toBe("opening");
    await expect.poll(() => panel?.getAttribute("data-state")).toBe("open");
  });

  it("times no transition under reduced motion, a literal duration class included", async () => {
    await commands.emulateMedia({ reducedMotion: "reduce" });
    onTestFinished(() => commands.emulateMedia({ reducedMotion: "no-preference" }));
    render(() => (
      <BottomSheet open>
        <BottomSheetPortal>
          <BottomSheetOverlay />
          <BottomSheetContent aria-label="Sheet">body</BottomSheetContent>
        </BottomSheetPortal>
      </BottomSheet>
    ));
    const scrim = document.querySelector<HTMLElement>('[data-slot="bottom-sheet-overlay"]');
    expect(scrim).not.toBeNull();
    const parts = [scrim, ...document.querySelectorAll('[data-slot="bottom-sheet-content"] *')];
    for (const el of parts) {
      if (!el) continue;
      const longest = Math.max(
        ...getComputedStyle(el).transitionDuration.split(",").map(parseFloat),
      );
      expect(longest, el.outerHTML.slice(0, 80)).toBeLessThan(0.001);
    }
  });
});

describe("BottomSheet body", () => {
  it("marks its body scrolled once the content leaves the top, and clears it back at the top", async () => {
    render(() => (
      <BottomSheet open>
        <BottomSheetPortal>
          <BottomSheetContent aria-label="Sheet">
            <BottomSheetBody>
              <div style={{ height: "3000px", flex: "none" }}>tall</div>
            </BottomSheetBody>
          </BottomSheetContent>
        </BottomSheetPortal>
      </BottomSheet>
    ));
    const body = document.querySelector<HTMLElement>('[data-slot="bottom-sheet-body"]');
    await expect.poll(() => body?.hasAttribute("data-scrolled")).toBe(false);
    body?.scrollTo({ top: 120 });
    await expect.poll(() => body?.hasAttribute("data-scrolled")).toBe(true);
    body?.scrollTo({ top: 0 });
    await expect.poll(() => body?.hasAttribute("data-scrolled")).toBe(false);
  });
});

describe("BottomSheet keep", () => {
  const TEXT = "Humidity reads forty percent";
  function KeptSheet(props: {
    open: () => boolean;
    setOpen: (v: boolean) => void;
    keep: () => boolean;
  }) {
    return (
      <BottomSheet keep={props.keep()} open={props.open()} onOpenChange={props.setOpen}>
        <BottomSheetPortal>
          <BottomSheetOverlay />
          <BottomSheetContent aria-label="Kept">
            <p>{TEXT}</p>
            <button type="button">Kept warmer</button>
          </BottomSheetContent>
        </BottomSheetPortal>
      </BottomSheet>
    );
  }
  const panel = () => document.querySelector<HTMLElement>('[data-slot="bottom-sheet-content"]');

  it("closes into a dormant layer and reopens on the same nodes", async () => {
    const [open, setOpen] = createSignal(true);
    render(() => <KeptSheet open={open} setOpen={setOpen} keep={() => true} />);
    await expect.poll(() => panel()?.getAttribute("data-state")).toBe("open");
    const first = panel();
    const layer = first?.parentElement;
    expect(first?.getAttribute("role")).toBe("dialog");
    expect(first?.getAttribute("aria-modal")).toBe("true");

    setOpen(false);
    flush();
    await expect.poll(() => panel()?.getAttribute("data-state")).toBe("closed");
    expect(panel()).toBe(first);
    expect(layer?.hasAttribute("data-dormant")).toBe(true);
    expect(first?.hasAttribute("role")).toBe(false);
    expect(first?.hasAttribute("aria-modal")).toBe(false);

    setOpen(true);
    flush();
    expect(panel()).toBe(first);
    expect(layer?.hasAttribute("data-dormant")).toBe(false);
    expect(first?.getAttribute("role")).toBe("dialog");
    await expect.poll(() => panel()?.getAttribute("data-state")).toBe("open");
  });

  it("takes no focus, no hit and no find while dormant", async () => {
    const beside = document.body.appendChild(document.createElement("button"));
    const [open, setOpen] = createSignal(true);
    render(() => <KeptSheet open={open} setOpen={setOpen} keep={() => true} />);
    await expect.poll(() => panel()?.getAttribute("data-state")).toBe("open");
    const warmer = panel()?.querySelector("button");
    const layer = panel()?.parentElement;
    if (!warmer || !layer) throw new Error("no kept sheet");
    const box = warmer.getBoundingClientRect();
    const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 };

    setOpen(false);
    flush();
    await expect.poll(() => layer.hasAttribute("data-dormant")).toBe(true);
    beside.focus();
    warmer.focus();
    expect(document.activeElement).toBe(beside);
    expect(layer.contains(document.elementFromPoint(at.x, at.y))).toBe(false);
    getSelection()?.removeAllRanges();
    expect((window as unknown as { find(t: string): boolean }).find(TEXT)).toBe(false);
  });

  it("unmounts at once when keep turns off while dormant, and unmounts on close without keep", async () => {
    const [open, setOpen] = createSignal(true);
    const [keep, setKeep] = createSignal(true);
    render(() => <KeptSheet open={open} setOpen={setOpen} keep={keep} />);
    await expect.poll(() => panel()?.getAttribute("data-state")).toBe("open");
    setOpen(false);
    flush();
    await expect.poll(() => panel()?.getAttribute("data-state")).toBe("closed");
    setKeep(false);
    flush();
    expect(panel()).toBeNull();

    setOpen(true);
    flush();
    await expect.poll(() => panel()?.getAttribute("data-state")).toBe("open");
    setOpen(false);
    flush();
    await expect.poll(() => panel()).toBeNull();
  });
});
