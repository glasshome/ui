import { type JSX } from "@solidjs/web";
import { createEffect, Show, useContext } from "solid-js";
import { SECTION_ROW_SURFACE } from "../lib/card-classes.js";
import { OnPanel } from "../lib/on-panel.js";
import { SECTION_INNER_RADIUS, SECTION_PADDING } from "../lib/section-tokens.js";
import { cn } from "../lib/utils.js";
import { focusedIn } from "../lib/behavior/focused.js";
import { focusWithoutTracking } from "../lib/behavior/focus-scope.js";
import { Icon } from "./icon.js";

type IconCellProps = {
  icon: string;
  /** The word under the picture. */
  name: string;
  /** What the thing looks like, drawn whole in a 5 by 4 box; the icon stands in when there is none. */
  picture?: JSX.Element;
  /** A ring with an arrow: something waits to be done to it. */
  ring?: boolean;
  /** A small sign before the name, such as a group of people for a community widget. */
  mark?: "people";
  /** Said after the name to a screen reader, for `mark` and `paused`. */
  note?: string;
  /** Greys the picture and lays a pause over it. */
  paused?: boolean;
  /** The ring's press is running: a ring fills once in the corner, and pressing does nothing. */
  busy?: boolean;
  /** Names the press; with `onPress` the whole cell is the button. */
  pressLabel?: string;
  /** As high as it is wide, for a grid of square pictures; the name keeps one line. */
  square?: boolean;
  onPress?: () => void;
  class?: string;
};

const CELL = "group/icon-cell relative flex min-w-0 flex-col gap-2 transition-none outline-none";
const PLATE = `${SECTION_ROW_SURFACE} ${SECTION_INNER_RADIUS} ${SECTION_PADDING}`;
/* A cell with no plate rings and presses a little outside its picture and name. */
const EDGE = "inset-0 rounded-[inherit]";
const FLAT_EDGE = "-inset-1.5 rounded-lg";
/* Three to a row on a phone leave no room for a long word on one line, so two lines are always held there; wider, a second line comes only with a name that needs it. */
const NAME =
  "line-clamp-2 text-center text-sm font-medium break-words hyphens-auto [hyphenate-limit-chars:8_4_5] max-sm:min-h-[2lh] max-sm:text-xs";
const SQUARE =
  "aspect-square *:data-[slot=icon-cell-name]:min-h-0 *:data-[slot=icon-cell-name]:text-xs *:data-[slot=icon-cell-picture]:aspect-auto *:data-[slot=icon-cell-picture]:min-h-0 *:data-[slot=icon-cell-picture]:flex-1";
const PAUSE = `bg-scrim absolute inset-0 grid place-items-center ${SECTION_INNER_RADIUS}`;

/** A thing in a grid, on the item surface: its picture or icon, its name under it, and a ring when it can be updated. */
export function IconCell(props: IconCellProps) {
  let root: HTMLDivElement | undefined;
  let pressed = false;
  const flat = useContext(OnPanel);
  const pressable = () => Boolean(props.onPress && props.pressLabel);
  createEffect(pressable, (now, before) => {
    // The press that clears its own ring drops the button; keep focus in the cell.
    const dropped = before === true && !now && pressed;
    pressed = false;
    if (dropped && root && !focusedIn(root)) focusWithoutTracking(root);
  });
  return (
    <div
      ref={(el) => (root = el)}
      tabindex="-1"
      data-slot="icon-cell"
      data-paused={props.paused ? "" : undefined}
      class={cn(CELL, !flat && PLATE, props.square && SQUARE, props.class)}
    >
      <span
        data-slot="icon-cell-picture"
        aria-hidden="true"
        class="relative grid aspect-[5/4] w-full place-items-center overflow-hidden group-data-[paused]/icon-cell:grayscale [&>img]:max-h-full [&>img]:max-w-full [&>img]:object-contain"
      >
        {props.picture ?? (
          <Icon icon={props.icon} width={36} height={36} class="text-foreground/80" />
        )}
        <Show when={props.paused}>
          <span data-slot="icon-cell-pause" class={PAUSE}>
            <Icon
              icon="lucide:pause"
              class="bg-foreground text-background size-9 rounded-full p-2"
            />
          </span>
        </Show>
      </span>
      <span data-slot="icon-cell-name" class={NAME}>
        <Show when={props.mark}>
          <Icon
            icon="lucide:users"
            data-slot="icon-cell-mark"
            width={14}
            height={14}
            class="text-muted-foreground me-1.5 inline-block align-[-2px]"
          />
        </Show>
        {props.name}
        <Show when={props.note}>
          <span class="sr-only"> {props.note}</span>
        </Show>
      </span>
      <Show when={props.ring}>
        <span
          data-slot="icon-cell-ring"
          aria-hidden="true"
          class={cn(
            "ring-foreground/60 pointer-events-none absolute ring-2 ring-inset",
            flat ? FLAT_EDGE : EDGE,
          )}
        >
          <Icon
            icon="lucide:arrow-up"
            class="bg-foreground text-background absolute end-3 top-3 size-6 rounded-full p-[5px]"
          />
        </span>
      </Show>
      <Show when={props.busy}>
        <span
          data-slot="icon-cell-turn"
          aria-hidden="true"
          class={cn(
            "border-foreground pointer-events-none absolute animate-[icon-cell-fill_1.3s_ease-in-out_both] rounded-full border-[3px] in-[.reduce-motion]:animate-none motion-reduce:animate-none",
            props.ring ? "end-1.5 top-1.5 size-9" : "end-3 top-3 size-6",
          )}
        />
      </Show>
      <Show when={pressable()}>
        <button
          type="button"
          data-slot="icon-cell-press"
          aria-label={props.pressLabel}
          aria-busy={props.busy ? "true" : undefined}
          onClick={() => {
            pressed = true;
            if (!props.busy) props.onPress?.();
          }}
          class={cn(
            "active:bg-foreground/10 focus-visible:ring-ring/50 absolute cursor-pointer touch-manipulation outline-none focus-visible:ring-[3px] aria-busy:cursor-progress",
            flat ? `${FLAT_EDGE} hover:bg-foreground/5` : EDGE,
          )}
        />
      </Show>
    </div>
  );
}
