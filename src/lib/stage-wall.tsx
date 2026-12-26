import { type JSX } from "@solidjs/web";
import { Show } from "solid-js";
import { Button } from "../solid/button.js";
import { Icon } from "../solid/icon.js";

export type StageMode = "day" | "night";

/** Draws the day and night button and takes the mode it leads to, named by what a press does next. */
export type StageModeChange =
  | { onModeChange: (mode: StageMode) => void; modeLabel: string }
  | { onModeChange?: undefined; modeLabel?: undefined };

const WALL =
  "absolute inset-0 -z-10 after:absolute after:inset-0 after:bg-[linear-gradient(rgb(0_0_0/0)_55%,rgb(0_0_0/0.01)_62%,rgb(0_0_0/0.03)_69%,rgb(0_0_0/0.06)_77%,rgb(0_0_0/0.09)_86%,rgb(0_0_0/0.12))] [&>*]:size-full [&_img]:size-full [&_img]:object-cover";
/* Dark enough by itself to carry white words over a white wallpaper. */
export const ON_WALL = "bg-[rgb(10_12_18/0.66)] text-white";
const MODE = `absolute end-3 top-3 z-10 rounded-full ${ON_WALL} hover:bg-[rgb(10_12_18/0.8)] hover:text-white dark:hover:bg-[rgb(10_12_18/0.8)] ring-1 ring-white/20 ring-inset focus-visible:ring-[3px] focus-visible:ring-white`;

/** The wallpaper a stage stands on, a little darker under the words at its foot. */
export function StageWall(props: { slot: string; wallpaper?: JSX.Element }) {
  return (
    <Show when={props.wallpaper}>
      {(wallpaper) => (
        <div data-slot={props.slot} aria-hidden="true" class={WALL}>
          {wallpaper()}
        </div>
      )}
    </Show>
  );
}

export function StageModeButton(props: {
  slot: string;
  mode?: StageMode;
  label?: string;
  onChange?: (mode: StageMode) => void;
}) {
  const night = () => props.mode === "night";
  return (
    <Show when={props.onChange}>
      {(change) => (
        <Button
          variant="ghost"
          size="icon-lg"
          data-slot={props.slot}
          aria-label={props.label}
          class={MODE}
          onClick={() => change()(night() ? "day" : "night")}
        >
          <Icon icon={night() ? "lucide:sun" : "lucide:moon"} />
        </Button>
      )}
    </Show>
  );
}
