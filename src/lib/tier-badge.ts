/* Metallic tier chip: 135deg brushed sweep, bright ends, dip in the middle. */

export const TIER_BADGE_CLASS =
  "inline-flex cursor-default select-none items-center rounded-lg px-2 py-0.5 font-black text-[10px] tracking-wide";

export type TierName = "pro" | "early-bird";

export const TIER_PRESETS: Record<TierName, { hi: string; lo: string; text: string }> = {
  pro: { hi: "oklch(0.78 0.084 215)", lo: "oklch(0.63 0.144 215)", text: "oklch(0.14 0.06 215)" },
  "early-bird": {
    hi: "oklch(0.88 0.11 90)",
    lo: "oklch(0.74 0.13 78)",
    text: "oklch(0.28 0.06 70)",
  },
};

/** Optional sweep shaping. Default is the symmetric brushed look (both ends
 *  `hi`, dipping to `lo` at the midpoint). The collectible/license golds are a
 *  lit bevel instead: they dip early and land on a darker `end`. */
export interface TierSweep {
  /** Far end of the sweep. Default: `hi` (symmetric). */
  end?: string;
  /** Where `lo` sits, in percent. Default: 50. */
  stop?: number;
}

/** Inline style for the metallic pill body. Keys are CSS property names (works
 *  as a Solid `style` object and, joined, as an Astro `style` string). */
export function tierBadgeStyle(
  hi: string,
  lo: string,
  text: string,
  sweep: TierSweep = {},
): Record<string, string> {
  const end = sweep.end ?? hi;
  const stop = sweep.stop ?? 50;
  return {
    background: `linear-gradient(135deg, ${hi}, ${lo} ${stop}%, ${end})`,
    color: text,
    "box-shadow": "inset 0 1px 0 oklch(1 0 0 / 0.45), 0 1px 2px oklch(0 0 0 / 0.25)",
  };
}
