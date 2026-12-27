import { describe, expect, it } from "vitest";
import { stageScale } from "../../src";
import { spanWidth, spanHeight } from "../../src/lib/stage-scale";

const PHONE = { width: 390, height: 400, top: 96 };
const TABLET = { width: 760, height: 820, top: 82 };

describe("stageScale", () => {
  it("never goes above the cap, on a phone or a tablet", () => {
    expect(stageScale([{ w: 2, h: 2 }], PHONE, 1.2)).toBe(1.2);
    expect(stageScale([{ w: 2, h: 2 }], TABLET, 1.7)).toBe(1.7);
    expect(stageScale([{ w: 1, h: 1 }], TABLET, 1.7)).toBe(1.7);
  });

  it("the smallest size fills 40% of the width where cap and fit allow it", () => {
    const scale = stageScale(
      [
        { w: 9, h: 1 },
        { w: 4, h: 1 },
      ],
      TABLET,
      1.7,
    );
    expect(scale * spanWidth(4)).toBeCloseTo(0.4 * TABLET.width, 6);
  });

  it("the fit of the largest size wins over the 40%", () => {
    const scale = stageScale(
      [
        { w: 2, h: 2 },
        { w: 4, h: 4 },
      ],
      PHONE,
      1.2,
    );
    expect(scale).toBeCloseTo((PHONE.width - 124) / spanWidth(4), 6);
    expect(scale * spanWidth(2)).toBeLessThan(0.4 * PHONE.width);
  });

  it("a 12 by 8 widget fits a 360 px stage", () => {
    const box = { width: 360, height: 330, top: 96 };
    const scale = stageScale([{ w: 12, h: 8 }], box, 1.2);
    expect(scale).toBeGreaterThan(0);
    expect(scale * spanWidth(12)).toBeLessThanOrEqual(box.width - 32);
    expect(scale * spanHeight(8)).toBeLessThanOrEqual(box.height - 116);
  });

  it("on a low, wide stage the picture ends 8 px over the 58 px of its label and dots", () => {
    const box = { width: 814, height: 192, top: 68 };
    const scale = stageScale([{ w: 2, h: 2 }], box, 1.7);
    expect((box.height - scale * spanHeight(2)) / 2).toBeCloseTo(58 + 8, 6);
  });

  it("the order of the sizes changes nothing", () => {
    const sizes = [
      { w: 2, h: 2 },
      { w: 6, h: 1 },
      { w: 4, h: 5 },
    ];
    expect(stageScale(sizes, PHONE, 1.2)).toBe(stageScale(sizes.toReversed(), PHONE, 1.2));
  });

  it("no sizes give 1, and a stage without room gives nothing below zero", () => {
    expect(stageScale([], PHONE, 1.2)).toBe(1);
    expect(stageScale([{ w: 2, h: 2 }], { width: 0, height: 0, top: 68 }, 1.2)).toBe(0);
  });

  it.each([
    [0, 0],
    [Number.NaN, 2],
    [2, Number.POSITIVE_INFINITY],
    [-3, 2],
    [100_000, 100_000],
    [1e308, 1e308],
  ])("a size of %d by %d gives a scale that can be drawn", (w, h) => {
    const scale = stageScale([{ w, h }], PHONE, 1.2);
    expect(scale).toBeGreaterThan(0);
    expect(scale).toBeLessThanOrEqual(1.2);
  });
});
