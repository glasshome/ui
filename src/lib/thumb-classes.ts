/* The one draggable knob: switch, slider. Colour
 * is the caller's (state, per-thumb tint), everything else
 * is this recipe, so the controls read as the same physical object. The
 * focus ring is not part of it: on a slider the thumb takes focus, on a switch
 * the track does. */
export const THUMB_CLASS =
  "block size-7 shrink-0 rounded-xl shadow-[0_2px_5px_oklch(0_0_0/0.35),inset_0_1px_0_oklch(1_0_0/0.35),inset_0_-2px_3px_oklch(0_0_0/0.2)]";

/* A rail pads by half a thumb so the knob stays inside the track at both ends;
 * the fill cancels the same inset to reach the rounded edges. */
/* A thumb painted the live channel colour sits on a track of that same colour,
 * so it needs its own edge to be found. */
export const THUMB_COLOR_RING = "border-2 border-white/90";

export const THUMB_RAIL_PAD = "px-3.5";
export const THUMB_RAIL_BLEED = "-mx-3.5";
