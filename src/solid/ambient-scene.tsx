import type { Component } from "solid-js";
// oxlint-disable-next-line solid/dynamic-in-polymorphic -- Dynamic picks a component from the scene table
import { Dynamic } from "@solidjs/web";
import type { AmbientPlane, AmbientSceneId } from "../lib/ambient-scenes.js";
import { cn } from "../lib/utils.js";
import { SnowScene } from "./ambient-snow.js";

const SCENES: Record<
  AmbientSceneId,
  Component<{ intensity: number; plane?: AmbientPlane; seed?: number; radius?: string }>
> = {
  snow: SnowScene,
};

const DEFAULT_INTENSITY = 0.6;

/** Fills its positioned parent; moves only inside the scene window (openAmbientWindow), still under reduced motion and reduce-blur.
 *  `swatch` packs the scene four times tighter each way, so a thumbnail of it shows what a screen of it looks like.
 *  `plane` draws only the scene's back or front layers; without it, all of them.
 *  `seed` varies what a pane plane leaves, so neighbouring panes differ and each keeps its own.
 *  `radius`, a CSS length, is the pane's corner, which a pane plane's snow follows round. */
const AmbientScene: Component<{
  scene: AmbientSceneId;
  intensity?: number;
  swatch?: boolean;
  plane?: AmbientPlane;
  seed?: number;
  radius?: string;
  class?: string;
}> = (props) => (
  <div
    data-slot="ambient-scene"
    data-scene={props.scene}
    data-intensity={props.intensity ?? DEFAULT_INTENSITY}
    data-swatch={props.swatch ? "" : undefined}
    data-plane={props.plane}
    aria-hidden="true"
    class={cn(
      "pointer-events-none absolute inset-0",
      props.plane === "pane" ? "overflow-visible" : "overflow-hidden",
      props.class,
    )}
  >
    <Dynamic
      component={SCENES[props.scene]}
      intensity={props.intensity ?? DEFAULT_INTENSITY}
      plane={props.plane}
      seed={props.seed}
      radius={props.radius}
    />
  </div>
);

export { AmbientScene };
