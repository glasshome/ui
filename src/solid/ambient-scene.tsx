import type { Component } from "solid-js";
// solid-reactivity-ok: Dynamic picks a component from the scene table
import { Dynamic } from "solid-js/web";
import type { AmbientSceneId } from "../lib/ambient-scenes.js";
import { cn } from "../lib/utils.js";
import { SnowScene } from "./ambient-snow.js";

const SCENES: Record<AmbientSceneId, Component<{ intensity: number }>> = {
  snow: SnowScene,
};

const DEFAULT_INTENSITY = 0.6;

/** Fills its positioned parent; moves only inside the motion window, still under reduced motion and reduce-blur.
 *  `swatch` packs the scene four times tighter each way, so a thumbnail of it shows what a screen of it looks like. */
const AmbientScene: Component<{
  scene: AmbientSceneId;
  intensity?: number;
  swatch?: boolean;
  class?: string;
}> = (props) => (
  <div
    data-slot="ambient-scene"
    data-scene={props.scene}
    data-intensity={props.intensity ?? DEFAULT_INTENSITY}
    data-swatch={props.swatch ? "" : undefined}
    data-motion-reader=""
    aria-hidden="true"
    class={cn("pointer-events-none absolute inset-0 overflow-hidden", props.class)}
  >
    <Dynamic component={SCENES[props.scene]} intensity={props.intensity ?? DEFAULT_INTENSITY} />
  </div>
);

export { AmbientScene };
