import { children, createEffect, createSignal, Show } from "solid-js";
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
  /** A write for this device is in flight: both presses read busy and do nothing. */
  busy?: boolean;
};

type DeviceTileProps = {
  name: string;
  shape: DeviceShape;
  /** Image URL drawn inside the shape. */
  picture?: string;
  current?: boolean;
  /** An empty dashed shape with a plus, the press that adds a device. */
  dashed?: boolean;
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

const PULSE_SIZE: Record<DeviceShape, string> = {
  phone: "h-[52px] w-[30px] rounded-[7px]",
  tablet: "h-[52px] w-[74px] rounded-[10px]",
  desk: "mb-2 h-11 w-[70px] rounded-t-md rounded-b-[2px]",
};

const DASHED = "shadow-[inset_0_0_0_2px_color-mix(in_oklab,var(--foreground)_35%,transparent)]";
const RING = "shadow-[0_0_0_2.5px_color-mix(in_oklab,var(--foreground)_70%,transparent)]";
const RING_ACCENT =
  "shadow-[0_0_0_2.5px_var(--material-accent),0_0_0_6px_color-mix(in_oklab,var(--material-accent)_25%,transparent)]";

function Pulse(props: { shape: DeviceShape }) {
  const [hidden, setHidden] = createSignal(false);
  createEffect(
    () => null,
    () => {
      const sync = () => setHidden(document.hidden);
      sync();
      document.addEventListener("visibilitychange", sync);
      return () => document.removeEventListener("visibilitychange", sync);
    },
  );
  return (
    <span
      data-slot="device-tile-pulse"
      aria-hidden="true"
      class={cn(
        "absolute top-0 shadow-[0_0_0_3px_var(--material-accent)] motion-safe:animate-[device-tile-pulse_1.8s_ease-out_infinite] motion-reduce:opacity-0",
        PULSE_SIZE[props.shape],
        hidden() && "[animation-play-state:paused]",
      )}
    />
  );
}

const OFFER =
  "focus-visible:ring-ring/50 grid size-11 touch-manipulation place-items-center rounded-full outline-none focus-visible:ring-[3px] active:scale-[0.97] aria-busy:cursor-progress aria-busy:opacity-60";
const OFFER_FACE = "grid size-8 place-items-center rounded-full shadow-md";

function OfferPress(props: {
  label: string;
  icon: string;
  busy?: boolean;
  onPress: () => void;
  class: string;
}) {
  return (
    <button
      type="button"
      aria-label={props.label}
      aria-busy={props.busy ? "true" : undefined}
      aria-disabled={props.busy ? "true" : undefined}
      onClick={() => {
        if (!props.busy) props.onPress();
      }}
      class={OFFER}
    >
      <span class={cn(OFFER_FACE, props.class)}>
        <Icon icon={props.icon} width={16} height={16} />
      </span>
    </button>
  );
}

/** A device drawn as a phone, tablet or desk; a waiting one pulses and carries let in and refuse over its shape. */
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
        <Show when={props.waiting}>
          <Pulse shape={props.shape} />
        </Show>
        <span
          data-slot="device-tile-shape"
          data-shape={props.shape}
          data-dashed={props.dashed ? "" : undefined}
          aria-hidden="true"
          class={cn(
            "text-muted-foreground relative grid place-items-center bg-cover bg-center",
            SHAPE_SIZE[props.shape],
            props.dashed ? DASHED : props.current || props.waiting ? RING_ACCENT : RING,
          )}
          style={{
            "background-image": props.picture && !props.dashed ? cssUrl(props.picture) : undefined,
          }}
        >
          <Show when={props.dashed}>
            <Icon icon="lucide:plus" width={20} height={20} />
          </Show>
        </span>
        <Show when={props.waiting}>
          {(waiting) => (
            <span
              data-slot="device-tile-offer"
              class="pointer-events-none absolute -bottom-5 flex [&>*]:pointer-events-auto"
            >
              <OfferPress
                label={waiting().allowLabel}
                icon="lucide:check"
                busy={waiting().busy}
                onPress={() => waiting().onAllow()}
                class="bg-(--material-accent) text-neutral-950"
              />
              <OfferPress
                label={waiting().refuseLabel}
                icon="lucide:x"
                busy={waiting().busy}
                onPress={() => waiting().onRefuse()}
                class="bg-popover text-foreground"
              />
            </span>
          )}
        </Show>
      </span>
      <span
        data-slot="device-tile-name"
        class={cn("line-clamp-2 max-w-full text-center break-words", props.waiting && "mt-3.5")}
      >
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
