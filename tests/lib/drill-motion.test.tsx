import { cleanup, render } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { DRILL_MOTION, MOTION_EXIT_MS, WASH_MOTION } from "../../src/lib/motion-classes";

afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
});

function mount(dir: "ltr" | "rtl") {
  document.documentElement.dir = dir;
  const view = render(() => <div class={DRILL_MOTION} data-expanded="" />);
  const el = view.container.firstElementChild as HTMLElement;
  el.getBoundingClientRect();
  return el;
}

describe("DRILL_MOTION on a fresh mount", () => {
  afterEach(() => {
    document.documentElement.dir = "ltr";
  });

  it.each([
    ["ltr", 1],
    ["rtl", -1],
  ] as const)("%s starts away from rest on the inline end", (dir, sign) => {
    const el = mount(dir);
    const transitions = el.getAnimations().filter((a) => a instanceof CSSTransition);
    expect(transitions.map((a) => (a as CSSTransition).transitionProperty).sort()).toEqual([
      "opacity",
      "translate",
    ]);
    const start = Number.parseFloat(getComputedStyle(el).translate);
    expect(Math.sign(start)).toBe(sign);
    expect(Number(getComputedStyle(el).opacity)).toBeLessThan(1);
  });
});

describe("DRILL_MOTION", () => {
  it("animates only translate and opacity", () => {
    expect(DRILL_MOTION).toContain("transition-[opacity,translate]");
    for (const token of DRILL_MOTION.split(" ")) {
      expect(token).not.toMatch(/(^|:)(w|h|left|right|m[trblxy]?|scale|size)-/);
    }
  });

  it("leaves on the micro tokens", () => {
    expect(DRILL_MOTION).toContain("data-[expanded]:duration-(--duration-expand)");
    expect(DRILL_MOTION).toContain("data-[closed]:duration-(--duration-micro)");
    expect(MOTION_EXIT_MS.drill).toBe(120);
  });
});

describe("WASH_MOTION", () => {
  it("washes once on the state duration and rests clear", () => {
    expect(WASH_MOTION).toContain("animate-wash");
    expect(WASH_MOTION).toContain("motion-reduce:animate-none");
    expect(WASH_MOTION).toContain("in-[.reduce-motion]:animate-none");
  });
});
