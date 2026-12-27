/** A dashboard's cell and the gap between two, in px at scale 1: the lattice a widget render is shot on. */
export const STAGE_CELL = { width: 90, height: 70, gap: 16 } as const;

export const spanWidth = (cells: number) => cells * STAGE_CELL.width + (cells - 1) * STAGE_CELL.gap;
export const spanHeight = (cells: number) =>
  cells * STAGE_CELL.height + (cells - 1) * STAGE_CELL.gap;

const MOST_CELLS = 1000;

/** Whole cells to draw for a length of any number: at least one, and no more than any stage tells apart. */
export const stageCells = (length: number) =>
  Number.isFinite(length) ? Math.min(MOST_CELLS, Math.max(1, Math.trunc(length))) : 1;

/* Room kept clear: beside the corner buttons, above and below a picture between them, at the sides of one under them. */
const BESIDE_BUTTONS = 124;
const OVER_AND_UNDER = 132;
const SIDES = 32;

/**
 * One scale for every size of a widget, so they compare at true size. The largest takes at most 84% of
 * the stage's width and 56% of its height, unless the smallest would then fill under 40% of the width.
 * `cap` and the fit of the largest win over that floor. `top` is the height the corner buttons take.
 */
export function stageScale(
  sizes: { w: number; h: number }[],
  box: { width: number; height: number; top: number },
  cap: number,
): number {
  if (sizes.length === 0) return 1;
  const { width, height, top } = box;
  const spans = sizes.map(({ w, h }) => ({
    w: spanWidth(stageCells(w)),
    h: spanHeight(stageCells(h)),
  }));
  const calm = spans.map((s) => Math.min((width * 0.84) / s.w, (height * 0.56) / s.h));
  const floor = (0.4 * width) / Math.min(...spans.map((s) => s.w));
  const fits = spans.map((s) =>
    Math.max(
      Math.min((width - BESIDE_BUTTONS) / s.w, (height - OVER_AND_UNDER) / s.h),
      Math.min((width - SIDES) / s.w, (height - 2 * top) / s.h),
    ),
  );
  return Math.max(0, Math.min(Math.max(Math.min(...calm), floor), cap, ...fits));
}
