/* The motion vocabulary. A thing arrives one of three ways and leaves the
 * same way in reverse, faster. Durations and curves are theme tokens, so
 * prefers-reduced-motion zeroes all of it in one place. */

const ARRIVE =
  "data-[expanded]:animate-in data-[expanded]:duration-(--duration-expand) data-[expanded]:ease-(--ease-expand)";
const LEAVE =
  "data-[closed]:animate-out data-[closed]:duration-(--duration-micro) data-[closed]:ease-(--ease-contract)";

/* Anchored panels (menu, popover, tooltip, hover card): unfold from the
 * trigger edge; each panel sets its origin from data-side or the pointer. */
export const OVERLAY_MOTION = `${ARRIVE} data-[expanded]:fade-in-0 data-[expanded]:zoom-in-90 ${LEAVE} data-[closed]:fade-out-0 data-[closed]:zoom-out-95`;

/* Field pickers: the clip-path reveal is what makes the panel read as the
 * field expanding, not a box dropping in. */
export const FIELD_MOTION = "data-[closed]:animate-select-out data-[expanded]:animate-select-in";

/* Anchored panels that own their trigger (dropdown menu): the panel covers
 * the trigger and unrolls out of the
 * trigger's box; the content writes --morph-h/--morph-radius from the
 * trigger it replaces, --morph-w is the anchor width the menu writes. */
export const MORPH_MOTION =
  "[--morph-w:var(--popover-anchor-width)] min-w-[var(--popover-anchor-width)] data-[expanded]:animate-morph-in data-[closed]:animate-morph-out";

/* A dialog anchored on the element that opened it (a tile): it grows out of that
 * element's centre and shrinks back into it, on transform and opacity alone. */
export const ANCHORED_MOTION =
  "data-[expanded]:animate-anchored-in data-[closed]:animate-anchored-out";

/* Content that opens in place under its trigger (collapsible, accordion): its one
 * child wrapper rides a grid row from 0fr to 1fr and back. */
export const DISCLOSURE_MOTION =
  "grid overflow-hidden data-[expanded]:animate-disclosure-open data-[closed]:animate-disclosure-close";

/* An exit that holds its last frame: a closed surface still mounted (kept, or waiting
 * for its unmount) rests invisible instead of snapping back. */
const REST_CLOSED = "data-[closed]:fill-mode-forwards";

/* Modals: rise into place. Sheets keep their slide. */
export const MODAL_MOTION = `${ARRIVE} data-[expanded]:fade-in-0 data-[expanded]:zoom-in-[0.94] data-[expanded]:slide-in-from-bottom-2 ${LEAVE} ${REST_CLOSED} data-[closed]:fade-out-0 data-[closed]:zoom-out-[0.96]`;

export const SCRIM_MOTION = `${ARRIVE} data-[expanded]:fade-in-0 ${LEAVE} ${REST_CLOSED} data-[closed]:fade-out-0`;

/* Content that swaps in place (tab panel, a row added to a list). */
export const SETTLE_MOTION =
  "animate-in fade-in-0 slide-in-from-bottom-1 duration-(--duration-state) ease-(--ease-expand)";

/* A cover that fades in once and rests; the animation ends, nothing runs after. */
export const VEIL_MOTION =
  "animate-in fade-in-0 duration-(--duration-state) ease-(--ease-emphasis) motion-reduce:animate-none in-[.reduce-motion]:animate-none";

/* A row the person was sent to: a tone wash on --duration-state that ends clear; reduced motion turns it off. */
export const WASH_MOTION =
  "animate-wash motion-reduce:animate-none in-[.reduce-motion]:animate-none";

/* The content a StaleVeil covers: black and white for as long as it is stale, no transition. */
export const STALE_CONTENT = "grayscale";

/* Every pressable dips the same amount. */
export const PRESS_DIP = "active:scale-[0.97]";

/* Hold progress: a fill grows out of the touch while held, dissolves once the
 * hold fires, and drains back faster if let go early. The host sets data-hold / data-fired. */
export const HOLD_MOTION =
  "scale-0 opacity-0 transition-[scale,opacity] duration-(--duration-state) ease-(--ease-contract) data-[hold]:scale-100 data-[hold]:opacity-100 data-[hold]:duration-(--duration-hold) data-[hold]:ease-linear data-[fired]:scale-100 data-[fired]:opacity-0";

/* A newcomer in the dock: a ring of the accent that fades once and leaves
 * nothing behind. The host sets data-arrived on the item. */
export const DOCK_ARRIVE_MOTION =
  "pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 ring-2 ring-primary shadow-[0_0_14px_var(--primary)] group-data-[arrived]:animate-dock-arrive";

/* Edit mode on the dock: every item sways a hair, neighbours out of step. The
 * host sets data-editing; the item under a finger stands still (data-dragging).
 * Rotate only, so it stays on the compositor. */
export const DOCK_EDIT_MOTION =
  "data-[editing]:animate-dock-jiggle data-[editing]:nth-even:[animation-direction:alternate-reverse] data-[dragging]:animate-none";

/* MODAL_MOTION's twin for a surface that stays mounted: it rises out of what
 * opened it, and its closed state is a resting style, since a mount door's exit
 * ends and leaves the element showing. */
export const RISE_MOTION =
  "origin-bottom transition-[opacity,scale,translate] data-[expanded]:duration-(--duration-expand) data-[expanded]:ease-(--ease-expand) data-[closed]:duration-(--duration-micro) data-[closed]:ease-(--ease-contract) data-[closed]:pointer-events-none data-[closed]:translate-y-2 data-[closed]:scale-95 data-[closed]:opacity-0";

/* A mounted surface that follows its subject from place to place (the
 * spotlight's hole and bubble). */
export const TRAVEL_MOTION =
  "transition-[translate,clip-path] duration-(--duration-morph) ease-(--ease-expand)";

/* An opaque sheet that mounts already expanded and slides over the page: starting: plays the enter on mount, where RISE_MOTION needs an element already mounted. */
export const DRILL_MOTION =
  "transition-[translate] data-[expanded]:duration-(--duration-expand) data-[expanded]:ease-(--ease-expand) data-[closed]:duration-(--duration-micro) data-[closed]:ease-(--ease-contract) data-[closed]:pointer-events-none data-[closed]:translate-x-full rtl:data-[closed]:-translate-x-full starting:translate-x-full rtl:starting:-translate-x-full";

/* The longest exit (delay plus duration) each door's data-[closed] classes run;
 * tests/lib/motion-exit.test.tsx holds these to the computed styles. */
export const MOTION_EXIT_MS: Record<
  "overlay" | "modal" | "anchored" | "scrim" | "field" | "sheet" | "disclosure" | "drill",
  number
> = {
  overlay: 120,
  modal: 120,
  anchored: 150,
  scrim: 120,
  field: 120,
  sheet: 500,
  disclosure: 200,
  drill: 120,
};

/* Beside `animate-pulse`: what stands in for content on its way keeps still under reduced motion. */
export const PULSE_STILLS = "in-[.reduce-motion]:animate-none motion-reduce:animate-none";
