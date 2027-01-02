import { render } from "@solidjs/testing-library";
import type { JSX } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import { findLayoutFaults, findSizeFaults } from "./sizes";

const px = (width: number, height = width) => ({
  width: `${width}px`,
  height: `${height}px`,
  "min-width": "0",
  padding: "0",
});

function faults(draw: () => JSX.Element) {
  render(() => <div class="p-10 text-sm">{draw()}</div>);
  return findSizeFaults([document]).map((f) => f.rule);
}

describe("a target", () => {
  it("of 20px is too small", () => {
    expect(faults(() => <button type="button" aria-label="Close" style={px(20)} />)).toEqual([
      "target-floor",
    ]);
  });

  it("that is wide and flat is too small", () => {
    expect(faults(() => <button type="button" aria-label="Close" style={px(90, 20)} />)).toEqual([
      "target-floor",
    ]);
  });

  it("of exactly 28px is enough", () => {
    expect(faults(() => <button type="button" aria-label="Close" style={px(28)} />)).toEqual([]);
  });

  it("drawn at 20px and pressed at 28px is enough", () => {
    expect(
      faults(() => (
        <button
          type="button"
          aria-label="Close"
          class="relative after:absolute after:-inset-1"
          style={px(20)}
        />
      )),
    ).toEqual([]);
  });

  it("counts the label a press lands on", () => {
    expect(
      faults(() => (
        <label class="flex p-3">
          <input type="checkbox" style={px(16)} /> Follow the sun
        </label>
      )),
    ).toEqual([]);
  });

  it("that is a link inside a sentence keeps the line's height", () => {
    expect(
      faults(() => (
        <p>
          Read <a href="#guide">the guide</a> before you start.
        </p>
      )),
    ).toEqual([]);
  });

  it("that is a link on its own line is a target like any other", () => {
    expect(
      faults(() => (
        <nav>
          <a href="#imprint">Imprint</a>
        </nav>
      )),
    ).toEqual(["target-floor"]);
  });

  it("that is disabled or hidden from everyone is left alone", () => {
    expect(
      faults(() => (
        <>
          <button type="button" disabled aria-label="Close" style={px(20)} />
          <button type="button" aria-hidden="true" tabindex={-1} style={px(20)} />
        </>
      )),
    ).toEqual([]);
  });

  it("half under an open layer keeps the size it has without it", () => {
    render(() => (
      <div class="p-10">
        <button type="button" aria-label="Open" style={px(28)} />
        <div
          popover="manual"
          class="m-0 h-20 w-40 p-0"
          style={{ inset: "auto", position: "fixed", top: "60px", left: "20px" }}
        />
      </div>
    ));
    document.querySelector<HTMLElement>("[popover]")?.showPopover();
    expect(findSizeFaults([document])).toEqual([]);
  });

  it("below the fold is measured by its box", () => {
    expect(
      faults(() => (
        <div style={{ "padding-top": "2000px" }}>
          <button type="button" aria-label="Close" style={px(20)} />
        </div>
      )),
    ).toEqual(["target-floor"]);
  });
});

describe("a target below the fold", () => {
  it("counts the area it adds around its drawing", () => {
    expect(
      faults(() => (
        <div style={{ "padding-top": "2000px" }}>
          <button
            type="button"
            aria-label="Close"
            class="relative after:absolute after:-inset-1"
            style={px(20)}
          />
        </div>
      )),
    ).toEqual([]);
  });
});

describe("a list", () => {
  it("cuts a target at its edge, which a scroll brings in whole", () => {
    expect(
      faults(() => (
        <div class="h-12 overflow-y-auto">
          <div class="h-4" />
          <button type="button" class="block h-11 w-24">
            Snow
          </button>
        </div>
      )),
    ).toEqual([]);
  });
});

describe("text", () => {
  it("under 12px is too small", () => {
    expect(faults(() => <span style={{ "font-size": "11px" }}>On since noon</span>)).toEqual([
      "text-floor",
    ]);
  });

  it("under 12px that nobody is meant to read is left alone", () => {
    expect(
      faults(() => (
        <span aria-hidden="true" style={{ "font-size": "11px" }}>
          21
        </span>
      )),
    ).toEqual([]);
  });

  const word = (extra: string) => (
    <div class={`w-16 overflow-hidden whitespace-nowrap ${extra}`}>Wohnzimmerbeleuchtung</div>
  );

  it("cut without a sign is a fault", () => {
    expect(faults(() => word(""))).toEqual(["text-cut"]);
  });

  it("that ends in an ellipsis or a line clamp says it is cut", () => {
    expect(faults(() => word("text-ellipsis"))).toEqual([]);
    expect(faults(() => <div class="line-clamp-1 w-16">Licht im Wohnzimmer</div>)).toEqual([]);
  });

  it("that a person can scroll to is not cut", () => {
    expect(faults(() => word("overflow-x-auto"))).toEqual([]);
  });

  it("only a screen reader gets is left alone", () => {
    expect(faults(() => <span class="sr-only">Wohnzimmerbeleuchtung</span>)).toEqual([]);
  });
});

describe("a layout", () => {
  const laid = (draw: () => JSX.Element) => {
    render(() => <div class="relative h-80 w-96 p-4 text-sm">{draw()}</div>);
    return findLayoutFaults(document.body, [...document.querySelectorAll("[data-cover]")]).map(
      (fault) => fault.rule,
    );
  };
  const row = (gap: number) => () => (
    <div class="flex items-center" style={{ gap: `${gap}px` }}>
      <label for="snow">Snow</label>
      <input id="snow" type="checkbox" />
    </div>
  );

  it("whose label stands over 200px from its control makes the eye travel", () => {
    expect(laid(row(210))).toEqual(["label-far"]);
  });

  it("whose label stands beside its control is right, however wide the label's box", () => {
    expect(laid(row(12))).toEqual([]);
  });

  it("whose label fills the room up to its control is far when its words are", () => {
    expect(
      laid(() => (
        <div class="flex">
          <label for="snow" class="flex-1">
            Snow
          </label>
          <input id="snow" type="checkbox" />
        </div>
      )),
    ).toEqual(["label-far"]);
  });

  it("whose label is short counts the line under it that explains the control", () => {
    expect(
      laid(() => (
        <div class="flex items-start">
          <div class="w-60">
            <label for="snow">Snow</label>
            <p id="hint">A line under the name that follows the time</p>
          </div>
          <input id="snow" aria-describedby="hint" type="checkbox" />
        </div>
      )),
    ).toEqual([]);
  });

  it("with two controls over each other is at fault once", () => {
    expect(
      laid(() => (
        <>
          <button type="button" class="absolute top-4 left-4 h-11 w-24">
            Save
          </button>
          <button type="button" class="absolute top-10 left-10 h-11 w-24">
            Share
          </button>
        </>
      )),
    ).toEqual(["controls-overlap"]);
  });

  it("with controls side by side, one in another, a field's own button and a bar over the list is right", () => {
    expect(
      laid(() => (
        <>
          <button type="button" class="h-11 w-24">
            Save
          </button>
          <button type="button" class="h-11 w-24">
            Share
          </button>
          <div class="relative">
            <input aria-label="Search" class="h-11 w-full" />
            <button type="button" aria-label="Clear" class="absolute top-1 right-1 size-9" />
          </div>
          <div class="h-24 overflow-y-auto">
            <button type="button" class="h-32 w-full">
              Snow
            </button>
            <div class="sticky bottom-0">
              <button type="button" class="h-11 w-full">
                Install
              </button>
            </div>
          </div>
        </>
      )),
    ).toEqual([]);
  });

  const picker = (slot: string) => () => (
    <div class="relative w-60">
      <button type="button" class="h-11 w-full">
        Living room
      </button>
      <button
        type="button"
        data-slot={slot}
        aria-label="Clear"
        class="absolute top-1 right-9 size-7"
      />
    </div>
  );

  it("with a picker's own clear button in the gap it keeps for it is right", () => {
    expect(laid(picker("picker-trigger-clear"))).toEqual([]);
  });

  it("with any other button on a picker is at fault", () => {
    expect(laid(picker("button"))).toEqual(["controls-overlap"]);
  });

  const pressableRow = (press: string) => () => (
    <div class="relative flex h-11 items-center">
      <button type="button" aria-label="Lights" class={`absolute ${press}`} />
      <span class="pointer-events-none relative flex-1">Lights</span>
      <button type="button" aria-label="Remove lights" class="relative size-9" />
    </div>
  );

  it("with a row that is pressed as a whole keeps its own buttons on top", () => {
    expect(laid(pressableRow("inset-0"))).toEqual([]);
  });

  it("with an empty button over part of a row is at fault", () => {
    expect(laid(pressableRow("inset-y-0 right-0 w-20"))).toEqual(["controls-overlap"]);
  });

  const covered = (top: string) => () => (
    <>
      <button type="button" class="h-11 w-24">
        Save
      </button>
      <div data-cover="" class="absolute left-0 h-11 w-full" style={{ top }} />
    </>
  );

  it("with a control under a cover is at fault", () => {
    expect(laid(covered("40px"))).toEqual(["control-covered"]);
  });

  it("with the control over what would cover it is right", () => {
    expect(
      laid(() => (
        <>
          <button type="button" class="relative z-10 h-11 w-24">
            Save
          </button>
          <div data-cover="" class="absolute top-4 left-0 h-11 w-full" />
        </>
      )),
    ).toEqual([]);
  });

  it("with the cover beside the control is right", () => {
    expect(laid(covered("100px"))).toEqual([]);
  });
});
