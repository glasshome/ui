import { Show } from "solid-js";
import { type JSX } from "@solidjs/web";
import { cn } from "../lib/utils.js";
import { Icon } from "./icon.js";

type FaceProps = {
  /** Names the button when the face is pressable; a dashed placeholder is hidden from assistive tech. */
  name: string;
  /** Defaults to the first letter of `name`. */
  initial?: string;
  /** Any CSS colour for the disc. */
  color?: string;
  /** Disc diameter in px. */
  size?: number;
  mark?: "crown" | "waiting";
  dashed?: boolean;
  /** An icon drawn in place of the initial. */
  icon?: string;
  caption?: JSX.Element;
  onPress?: () => void;
  class?: string;
};

const DEFAULT_SIZE = 40;

/** A person as a round initial, with an optional crown or waiting mark and a caption under it. */
export function Face(props: FaceProps) {
  const size = () => props.size ?? DEFAULT_SIZE;
  const disc = () => (
    <span
      data-slot="face-disc"
      role={props.dashed ? undefined : "img"}
      aria-label={props.dashed ? undefined : props.name}
      aria-hidden={props.dashed ? "true" : undefined}
      class={cn(
        "relative grid flex-none place-items-center rounded-full font-semibold",
        props.dashed
          ? "text-muted-foreground shadow-[inset_0_0_0_2px_color-mix(in_oklab,var(--foreground)_35%,transparent)]"
          : props.color
            ? "text-neutral-950"
            : "bg-muted text-foreground",
      )}
      style={{
        width: `${size()}px`,
        height: `${size()}px`,
        "font-size": `${size() * 0.4}px`,
        "background-color": props.dashed ? undefined : props.color,
      }}
    >
      <Show
        when={props.icon}
        fallback={<Show when={!props.dashed}>{props.initial ?? props.name.slice(0, 1)}</Show>}
      >
        {(icon) => <Icon icon={icon()} width={size() * 0.45} height={size() * 0.45} />}
      </Show>
      <Show when={props.mark}>
        {(mark) => (
          <span
            data-slot="face-mark"
            data-mark={mark()}
            aria-hidden="true"
            class={cn(
              "ring-background absolute -top-1 -right-1 grid min-h-4 min-w-4 place-items-center rounded-full ring-2",
              mark() === "crown" ? "bg-warning text-background" : "bg-muted text-foreground",
            )}
            style={{ width: `${size() * 0.42}px`, height: `${size() * 0.42}px` }}
          >
            <Icon
              icon={mark() === "crown" ? "lucide:crown" : "lucide:clock"}
              width="62%"
              height="62%"
            />
          </span>
        )}
      </Show>
    </span>
  );
  const body = () => (
    <>
      {disc()}
      <Show when={props.caption}>
        {(caption) => (
          <span data-slot="face-caption" class="text-muted-foreground text-xs">
            {caption()}
          </span>
        )}
      </Show>
    </>
  );
  const frame = "flex touch-manipulation flex-col items-center gap-1.5 text-xs";
  return (
    <Show
      when={props.onPress && !props.dashed}
      fallback={
        <span
          data-slot="face"
          aria-hidden={props.dashed ? "true" : undefined}
          class={cn(frame, props.class)}
        >
          {body()}
        </span>
      }
    >
      <button
        type="button"
        data-slot="face"
        onClick={() => props.onPress?.()}
        class={cn(
          frame,
          "focus-visible:ring-ring/50 rounded-lg outline-none focus-visible:ring-[3px] active:scale-[0.97]",
          props.class,
        )}
      >
        {body()}
      </button>
    </Show>
  );
}
