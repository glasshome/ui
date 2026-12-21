import { children, Show } from "solid-js";
import { type JSX } from "@solidjs/web";
import { cssUrl } from "../lib/css-url.js";
import { cn } from "../lib/utils.js";
import { Icon } from "./icon.js";

type DeviceShape = "phone" | "tablet" | "desk";

type Waiting = {
  onAllow: () => void;
  onRefuse: () => void;
  allowLabel: string;
  refuseLabel: string;
};

type DeviceTileProps = {
  name: string;
  shape: DeviceShape;
  /** Image URL drawn inside the shape. */
  picture?: string;
  current?: boolean;
  caption?: JSX.Element;
  class?: string;
} & (
  | {
      /** A device asking to join: shown with let in and refuse, named by the labels given. */
      waiting?: Waiting;
      onPress?: never;
      pressLabel?: never;
    }
  | {
      waiting?: never;
      /** The whole tile presses as one button, named by `pressLabel`. */
      onPress: () => void;
      pressLabel: string;
    }
);

const SHAPE_SIZE: Record<DeviceShape, string> = {
  phone: "h-[52px] w-[30px] rounded-[7px]",
  tablet: "h-[52px] w-[74px] rounded-[10px]",
  desk: "mb-2 h-11 w-[70px] rounded-t-md rounded-b-[2px] after:absolute after:inset-x-[-8px] after:bottom-[-8px] after:h-1 after:rounded-b-[4px] after:bg-[color-mix(in_oklab,var(--foreground)_70%,transparent)]",
};

const RING = "shadow-[0_0_0_2.5px_color-mix(in_oklab,var(--foreground)_70%,transparent)]";
const RING_ACCENT =
  "shadow-[0_0_0_2.5px_var(--material-accent),0_0_0_6px_color-mix(in_oklab,var(--material-accent)_25%,transparent)]";

/** A device drawn as a phone, tablet or desk; a waiting one carries let in and refuse over its shape. */
export function DeviceTile(props: DeviceTileProps) {
  const caption = children(() => props.caption);
  return (
    <div
      data-slot="device-tile"
      data-current={props.current ? "" : undefined}
      data-waiting={props.waiting ? "" : undefined}
      class={cn(
        "text-muted-foreground relative flex w-[82px] flex-col items-center gap-[7px] text-xs",
        props.current && "text-foreground font-semibold",
        props.class,
      )}
    >
      <Show when={props.onPress}>
        {(press) => (
          <button
            type="button"
            data-slot="device-tile-press"
            aria-label={props.pressLabel}
            onClick={() => press()()}
            class="focus-visible:ring-ring/50 absolute inset-0 z-10 touch-manipulation rounded-lg outline-none focus-visible:ring-[3px] active:scale-[0.97]"
          />
        )}
      </Show>
      <span class="relative grid place-items-center">
        <span
          data-slot="device-tile-shape"
          data-shape={props.shape}
          aria-hidden="true"
          class={cn(
            "relative bg-cover bg-center",
            SHAPE_SIZE[props.shape],
            props.current || props.waiting ? RING_ACCENT : RING,
          )}
          style={{ "background-image": props.picture ? cssUrl(props.picture) : undefined }}
        />
        <Show when={props.waiting}>
          {(waiting) => (
            <span
              data-slot="device-tile-offer"
              class="pointer-events-none absolute -bottom-[18px] flex gap-1.5 [&>*]:pointer-events-auto"
            >
              <button
                type="button"
                aria-label={waiting().allowLabel}
                onClick={() => waiting().onAllow()}
                class="focus-visible:ring-ring/50 grid size-9 place-items-center rounded-full bg-(--material-accent) text-neutral-950 shadow-md outline-none focus-visible:ring-[3px] active:scale-[0.97]"
              >
                <Icon icon="lucide:check" width={16} height={16} />
              </button>
              <button
                type="button"
                aria-label={waiting().refuseLabel}
                onClick={() => waiting().onRefuse()}
                class="bg-popover text-foreground focus-visible:ring-ring/50 grid size-9 place-items-center rounded-full shadow-md outline-none focus-visible:ring-[3px] active:scale-[0.97]"
              >
                <Icon icon="lucide:x" width={16} height={16} />
              </button>
            </span>
          )}
        </Show>
      </span>
      <span data-slot="device-tile-name" class={cn("max-w-full truncate", props.waiting && "mt-4")}>
        {props.name}
      </span>
      <Show when={caption()}>
        <span data-slot="device-tile-caption" class="text-muted-foreground max-w-full truncate">
          {caption()}
        </span>
      </Show>
    </div>
  );
}
