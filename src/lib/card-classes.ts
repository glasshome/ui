import { PRESS_DIP } from "./motion-classes.js";

const CARD_KNOBS =
  "glass surface [--glass-grain:var(--_material-grain)] [--glass-wash:20%] [--glass-rim:0.3] [--glass-lift:0.45] [--glass-shade:0.05] dark:[--glass-shade:0]";

export const CARD_SURFACE_BASE = `${CARD_KNOBS} [--glass-base:color-mix(in_srgb,var(--card)_var(--material-clarity),transparent)]`;

const CARD_FILTERS =
  "backdrop-blur-[var(--glass-blur,var(--material-blur,24px))] backdrop-saturate-[calc(var(--_material-vibrancy,1)*1.8)] backdrop-brightness-[calc(1+(var(--_material-vibrancy,1)-1)*0.2)]";

export const CARD_BLUR = `surface ${CARD_FILTERS}`;

/* A card's blur as its own layer beneath it, so motion drops it by opacity alone (holdMotion): removing a live backdrop-filter re-rasters all it covered. */
export const CARD_BLUR_LAYER = `glass-backdrop pointer-events-none absolute inset-0 ${CARD_FILTERS}`;

export const CARD_SURFACE = `${CARD_SURFACE_BASE} ${CARD_BLUR}`;

/* A section that must look the same over any part of the wallpaper: the card at 80%, with the
 * material's own clarity over what is left. */
export const SECTION_SURFACE = `${CARD_KNOBS} [--glass-base:color-mix(in_srgb,var(--card)_80%,color-mix(in_srgb,var(--card)_var(--material-clarity),transparent))] ${CARD_BLUR}`;

/* A surface that content scrolls under all the time: the card at 94% and no blur, which would be
 * drawn again on every frame of the scroll. */
export const CARD_SURFACE_STEADY = `${CARD_KNOBS} [--glass-base:color-mix(in_srgb,var(--card)_94%,transparent)]`;

/* Opaque fill, no blur: for busy/dark backgrounds and transform-animated
 * contexts where backdrop-blur can't run. */
export const CARD_SURFACE_OPAQUE = CARD_KNOBS;

/* Rows inside a section: the card material again, one step in, so a row never
 * reads as a flat plate on a glass panel. `glass-item` draws Ink on the element itself. */
export const SECTION_ROW_SURFACE =
  "glass glass-item [--glass-rim:0.3] [--glass-base:color-mix(in_srgb,var(--card)_var(--material-clarity),transparent)]";

/* Recessed track frame (tabs, segmented controls). */
export const TRACK_SURFACE = "glass-control border border-border/50 bg-card/40";

export const CARD_PADDING = {
  slots: "flex flex-col gap-3 p-3 md:gap-4 md:p-4",
  md: "flex flex-col gap-3 p-4", // ui-text-ok: utility classes
  sm: "flex flex-col gap-2 p-3", // ui-text-ok: utility classes
  none: "",
} as const;

export type CardPadding = keyof typeof CARD_PADDING;

export const CARD_INTERACTIVE =
  "cursor-pointer transition-glass hover:[--glass-light:0.09] focus-within:[--glass-edge:var(--border)]";

/* A row that activates as a whole. Two focus selectors, one look: the row may
 * be focusable itself, or hold an absolutely-positioned overlay button. */
export const SECTION_ROW_INTERACTIVE = `${CARD_INTERACTIVE} ${PRESS_DIP} outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50`;

/* The same press on a panel, where a row has no plate: hover, press and focus draw a rounded wash
 * that reaches past the row's words, so the words keep the panel's edge. */
export const FLAT_ROW_INTERACTIVE =
  "relative cursor-pointer touch-manipulation outline-none after:pointer-events-none after:absolute after:-inset-x-2 after:inset-y-0 after:rounded-lg hover:after:bg-foreground/5 active:after:bg-foreground/10 focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50 focus-visible:after:ring-inset has-[:focus-visible]:after:ring-[3px] has-[:focus-visible]:after:ring-ring/50 has-[:focus-visible]:after:ring-inset";
