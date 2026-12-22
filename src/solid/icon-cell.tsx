import { createEffect, Show } from "solid-js";
import { cn } from "../lib/utils.js";
import { focusWithoutTracking } from "../lib/behavior/focus-scope.js";
import { Icon } from "./icon.js";

type IconCellProps = {
  icon: string;
  /** The word under the icon. */
  name: string;
  /** A ring with an arrow on the icon: something waits to be done to it. */
  ring?: boolean;
  /** A small sign in the icon's corner, such as a group of people for a community widget. */
  mark?: "people";
  /** Said after the name to a screen reader, for `mark` and `paused`. */
  note?: string;
  /** An empty dashed box, the press that adds one. */
  dashed?: boolean;
  /** Greys the icon and lays a pause over it. */
  paused?: boolean;
  /** The ring's press is running: the ring fills once, and pressing does nothing. */
  busy?: boolean;
  /** Names the press; with `onPress` the whole icon is the button. */
  pressLabel?: string;
  onPress?: () => void;
  class?: string;
};

const BOX =
  "relative grid aspect-square min-h-11 w-full place-items-center rounded-[18px] transition-[opacity,filter] duration-300";
const FILLED = "bg-[color-mix(in_oklab,var(--foreground)_9%,transparent)] text-foreground";
const DASHED =
  "text-muted-foreground shadow-[inset_0_0_0_2px_color-mix(in_oklab,var(--foreground)_25%,transparent)]";

/** A thing in a grid: its icon, its name under it, and a ring when it can be updated or otherwise acted on. */
export function IconCell(props: IconCellProps) {
  let root: HTMLDivElement | undefined;
  let pressed = false;
  const pressable = () => Boolean(props.onPress && props.pressLabel);
  createEffect(pressable, (now, before) => {
    // The press that clears its own ring drops the button; keep focus in the cell.
    const dropped = before === true && !now && pressed;
    pressed = false;
    if (dropped && (!document.activeElement || document.activeElement === document.body)) {
      focusWithoutTracking(root);
    }
  });
  const body = () => (
    <>
      <Icon icon={props.icon} width={26} height={26} aria-hidden="true" />
      <Show when={props.ring}>
        <span
          data-slot="icon-cell-ring"
          aria-hidden="true"
          class="pointer-events-none absolute -inset-0.5 rounded-[20px] shadow-[inset_0_0_0_2px_var(--material-accent)]"
        >
          <span class="text-primary-foreground absolute -top-[5px] -right-[5px] grid size-[18px] place-items-center rounded-full bg-(--material-accent)">
            <Icon icon="lucide:arrow-up" width={12} height={12} />
          </span>
        </span>
      </Show>
      <Show when={props.busy}>
        <span
          data-slot="icon-cell-turn"
          aria-hidden="true"
          class="pointer-events-none absolute -inset-1.5 animate-[icon-cell-fill_1.3s_ease-in-out_both] rounded-full border-[3px] border-(--material-accent) in-[.reduce-motion]:animate-none motion-reduce:animate-none"
        />
      </Show>
      <Show when={props.mark}>
        <span
          data-slot="icon-cell-mark"
          aria-hidden="true"
          class="text-muted-foreground absolute right-1 bottom-1"
        >
          <Icon icon="lucide:users" width={14} height={14} />
        </span>
      </Show>
      <Show when={props.paused}>
        <span
          data-slot="icon-cell-pause"
          aria-hidden="true"
          class="bg-scrim text-primary-foreground absolute inset-0 grid place-items-center rounded-[18px]"
        >
          <Icon icon="lucide:pause" width={22} height={22} />
        </span>
      </Show>
    </>
  );
  const paint = () => cn(BOX, props.dashed ? DASHED : FILLED, props.paused && "grayscale");
  return (
    <div
      ref={(el) => (root = el)}
      tabindex="-1"
      data-slot="icon-cell"
      data-paused={props.paused ? "" : undefined}
      data-dashed={props.dashed ? "" : undefined}
      class={cn("flex min-w-0 flex-col gap-[5px] outline-none", props.class)}
    >
      <Show
        when={pressable()}
        fallback={
          <span data-slot="icon-cell-icon" aria-hidden="true" class={paint()}>
            {body()}
          </span>
        }
      >
        <button
          type="button"
          data-slot="icon-cell-icon"
          aria-label={props.pressLabel}
          aria-busy={props.busy ? "true" : undefined}
          onClick={() => {
            pressed = true;
            if (!props.busy) props.onPress?.();
          }}
          class={cn(
            paint(),
            "focus-visible:ring-ring/50 touch-manipulation outline-none focus-visible:ring-[3px] active:scale-[0.97] aria-busy:cursor-progress",
          )}
        >
          {body()}
        </button>
      </Show>
      <span
        data-slot="icon-cell-name"
        class="text-muted-foreground truncate text-center text-[11.5px] font-medium"
      >
        {props.name}
        <Show when={props.note}>
          <span class="sr-only"> {props.note}</span>
        </Show>
      </span>
    </div>
  );
}
