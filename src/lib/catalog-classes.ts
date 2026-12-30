/* The columns widgets stand in, in container units: two, four from 40rem, five from 72rem. A page's
 * grid takes the whole class inside a `@container`; Shelf fits the same columns plus a part of the next. */
export const CATALOG_COLUMNS =
  "grid grid-cols-[repeat(var(--catalog-columns),minmax(0,1fr))] gap-x-(--catalog-gap) gap-y-7 [--catalog-columns:2] [--catalog-gap:0.625rem] @min-[40rem]:[--catalog-columns:4] @min-[40rem]:[--catalog-gap:1rem] @min-[72rem]:[--catalog-columns:5]";

/* The large item's box, shared with its skeleton. */
export const HERO_BOX =
  "relative isolate block aspect-[5/4] w-full overflow-hidden rounded-lg @min-[40rem]:aspect-video @min-[72rem]:aspect-[2/1]";

/** The tone an item's hue stands for, in the HSL circle the Hub measures it in; without one it stays neutral. */
export const hueTone = (hue: number | undefined): string =>
  hue === undefined ? "var(--muted-foreground)" : `hsl(${hue} 60% 50%)`;
