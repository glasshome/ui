import { render } from "@solidjs/testing-library";
import type { JSX } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import { findSizeFaults } from "./sizes";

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
