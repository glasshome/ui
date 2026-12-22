import { Show } from "solid-js";
import { cn } from "../lib/utils.js";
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
  /** The ring's press is running: the ring turns, and pressing does nothing. */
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
  const body = () => (
    <>
      <Icon icon={props.icon} width={26} height={26} aria-hidden="true" />
      <Show when={props.ring}>
        <span
          data-slot="icon-cell-ring"
          aria-hidden="true"
          class="pointer-events-none absolute -inset-0.5 rounded-[20px] shadow-[inset_0_0_0_2px_var(--material-accent)]"
        >
          <span class="absolute -top-[5px] -right-[5px] grid size-[18px] place-items-center rounded-full bg-(--material-accent) text-neutral-950">
            <Icon icon="lucide:arrow-up" width={12} height={12} />
          </span>
        </span>
      </Show>
      <Show when={props.busy}>
        <span
          data-slot="icon-cell-turn"
          aria-hidden="true"
          class="pointer-events-none absolute -inset-1.5 rounded-full border-[3px] border-(--material-accent) border-t-transparent motion-safe:animate-spin"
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
          class="absolute inset-0 grid place-items-center rounded-[18px] bg-black/45 text-white"
        >
          <Icon icon="lucide:pause" width={22} height={22} />
        </span>
      </Show>
    </>
  );
  const paint = () => cn(BOX, props.dashed ? DASHED : FILLED, props.paused && "grayscale");
  return (
    <div
      data-slot="icon-cell"
      data-paused={props.paused ? "" : undefined}
      data-dashed={props.dashed ? "" : undefined}
      class={cn("flex min-w-0 flex-col gap-[5px]", props.class)}
    >
      <Show
        when={props.onPress && props.pressLabel}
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
