import { seededSequence } from "./seeded.js";

export const AMBIENT_SCENE_IDS = ["snow"] as const;

export type AmbientSceneId = (typeof AMBIENT_SCENE_IDS)[number];

/** Back draws behind the widgets; front passes in front of them while it falls, then fades; pane is what the scene leaves on each glass pane. */
export type AmbientPlane = "back" | "front" | "pane";

/** A host declares this on each pane's own glass, inside an element wearing ambientPaneStyle, so the art lies in the glass over its fill. */
export const AMBIENT_PANE_GLASS =
  "--glass-grain: var(--ambient-pane, none), var(--_material-grain, none);";

// styles/ambient-frost.css declares one --_snow-pile-N per variant, for each scheme.
const PILE_VARIANTS = 3;
// The art is 4:3: no wider than this many pane heights, so a short pane holds all of it.
const PILE_PER_HEIGHT = 1.2;

const PANE_ART: Record<
  AmbientSceneId,
  (next: () => number, intensity: number, paneHeight: number | undefined) => string
> = {
  snow: (next, intensity, paneHeight) => {
    const variant = Math.floor(next() * PILE_VARIANTS);
    const reach = 0.7 + 0.3 * intensity;
    const share = Math.round((44 + next() * 10) * reach);
    const cap = Math.round((190 + next() * 40) * reach);
    const fit = paneHeight === undefined ? "" : `, ${Math.round(paneHeight * PILE_PER_HEIGHT)}px`;
    return `var(--_snow-pile-${variant}) right bottom / min(${share}%, ${cap}px${fit}) auto no-repeat`;
  },
};

/** What a scene leaves inside one pane's glass, as the inheriting --ambient-pane layer; the seed picks and sizes it, so neighbouring panes differ and each keeps its own. Given the pane's height, it stays inside a short pane. */
export function ambientPaneStyle(
  scene: AmbientSceneId,
  seed: number,
  intensity = 1,
  paneHeight?: number,
): { "--ambient-pane": string } {
  const amount = Math.min(1, Math.max(0, intensity));
  return { "--ambient-pane": PANE_ART[scene](seededSequence(seed), amount, paneHeight) };
}
