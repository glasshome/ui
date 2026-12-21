import { describe, expect, it } from "vitest";
import { DRILL_MOTION, MOTION_EXIT_MS } from "../../src/lib/motion-classes";

describe("DRILL_MOTION", () => {
  it("animates only translate and opacity", () => {
    expect(DRILL_MOTION).toContain("transition-[opacity,translate]");
    for (const token of DRILL_MOTION.split(" ")) {
      expect(token).not.toMatch(/(^|:)(w|h|left|right|m[trblxy]?|scale|size)-/);
    }
  });

  it("enters from the inline end and mirrors in RTL", () => {
    expect(DRILL_MOTION).toContain("data-[closed]:translate-x-full");
    expect(DRILL_MOTION).toContain("rtl:data-[closed]:-translate-x-full");
  });

  it("enters on the expand tokens and leaves on the micro tokens", () => {
    expect(DRILL_MOTION).toContain("data-[expanded]:duration-(--duration-expand)");
    expect(DRILL_MOTION).toContain("data-[closed]:duration-(--duration-micro)");
    expect(MOTION_EXIT_MS.drill).toBe(120);
  });
});
