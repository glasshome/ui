import { describe, expect, it } from "vitest";
import { growDrift } from "../../src/lib/snow-drift.js";

const WIDTHS = [60, 120, 300, 620, 1256];
const SEEDS = Array.from({ length: 24 }, (_, i) => i * 7919 + 1);

const pointsOf = (path: string) =>
  [...path.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map(
    ([, x, y]) => [Number(x), Number(y)] as const,
  );
const centersOf = (path: string) =>
  [...path.matchAll(/M(-?[\d.]+) (-?[\d.]+)a([\d.]+) /g)].map(
    ([, x, , rx]) => Number(x) + Number(rx),
  );
const turnsOf = (points: readonly (readonly [number, number])[]) => {
  let heading = 0;
  let turns = 0;
  for (const [i, [, y]] of points.entries()) {
    const step = Math.sign(y - (points[i - 1]?.[1] ?? y));
    if (step === 0) continue;
    if (heading !== 0 && step !== heading) turns++;
    heading = step;
  }
  return turns;
};

describe("a drift on a pane's top edge", () => {
  it("the same seed lays the same drift, and each seed its own", () => {
    expect(growDrift(300, 12, 5)).toEqual(growDrift(300, 12, 5));
    const bodies = SEEDS.map((seed) => growDrift(300, 12, seed)?.body);
    expect(new Set(bodies).size).toBe(SEEDS.length);
  });

  it("a pane narrower than 60px gets none", () => {
    expect(growDrift(59, 12, 1)).toBeUndefined();
    expect(growDrift(60, 12, 1)).toBeDefined();
  });

  it("spans the pane and stands no taller than 12.5px above its edge, so it never reaches the widget above", () => {
    for (const width of WIDTHS) {
      for (const seed of SEEDS) {
        const drift = growDrift(width, 12, seed);
        if (!drift) throw new Error(`no drift at ${width}px`);
        expect(drift.width).toBe(width);
        const crest = pointsOf(drift.crest);
        for (const [x, y] of crest) {
          expect(x).toBeGreaterThanOrEqual(0);
          expect(x).toBeLessThanOrEqual(width);
          expect(drift.lift - y).toBeLessThanOrEqual(12.5 + 0.05);
        }
        for (const glint of drift.glints) {
          expect(glint.x).toBeGreaterThanOrEqual(crest[0]?.[0] ?? 0);
          expect(glint.x).toBeLessThanOrEqual(crest.at(-1)?.[0] ?? width);
        }
      }
    }
  });

  it("along its settled middle the crest turns up or down at least every 20px, so the snow never reads as one smooth line", () => {
    for (const width of [300, 620, 1256]) {
      for (const seed of SEEDS) {
        const crest = pointsOf(growDrift(width, 12, seed)?.crest ?? "");
        const from = (crest[0]?.[0] ?? 0) + 30;
        const to = (crest.at(-1)?.[0] ?? 0) - 30;
        const middle = crest.filter(([x]) => x >= from && x <= to);
        expect(turnsOf(middle)).toBeGreaterThanOrEqual(Math.floor((to - from) / 20));
      }
    }
  });

  it("shades soft lumps along its body, none past its ends", () => {
    for (const width of WIDTHS) {
      for (const seed of SEEDS) {
        const drift = growDrift(width, 12, seed);
        if (!drift) throw new Error(`no drift at ${width}px`);
        const crest = pointsOf(drift.crest);
        const lumps = [...centersOf(drift.bulges), ...centersOf(drift.pockets)];
        expect(lumps.length).toBeGreaterThan(0);
        for (const x of lumps) {
          expect(x).toBeGreaterThanOrEqual(crest[0]?.[0] ?? 0);
          expect(x).toBeLessThanOrEqual(crest.at(-1)?.[0] ?? width);
        }
      }
    }
  });
});
