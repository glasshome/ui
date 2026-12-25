import { createEffect, createSignal, createUniqueId, Show } from "solid-js";
import { cn } from "../lib/utils.js";
import { Icon } from "./icon.js";

type ConnectionEnd = { icon: string; label: string };

const NODE_SIZE = { sm: "size-7", md: "size-10" } as const;

function Node(props: { end: ConnectionEnd; size: "sm" | "md"; ringed?: boolean }) {
  return (
    <span
      data-slot="connection-line-node"
      class={cn(
        "bg-foreground/10 text-foreground ring-border grid shrink-0 place-items-center rounded-[30%] ring-1 transition-shadow duration-(--duration-morph) ring-inset",
        NODE_SIZE[props.size],
        props.ringed && "ring-destructive ring-[1.5px]",
      )}
    >
      <Icon icon={props.end.icon} width="52%" height="52%" />
    </span>
  );
}

// Rests clear of the wire, so a finished pass and reduced motion show nothing.
const GLINT =
  "absolute -top-[3px] -bottom-[3px] left-0 w-[30%] [transform:translateX(-100%)] rounded-sm bg-[linear-gradient(90deg,transparent,color-mix(in_oklab,var(--foreground)_85%,transparent),transparent)] motion-reduce:animate-none";

// Classes sit on each part: an ancestor [data-slot] or [data-state] selector restyles other components' subtrees.
function Parts(props: {
  state: "connected" | "connecting" | "broken";
  start: ConnectionEnd;
  end: ConnectionEnd;
  size: "sm" | "md";
  paused: boolean;
}) {
  const half = () =>
    cn(
      "h-full flex-1 transition-[scale,background-color] duration-(--duration-morph) ease-(--ease-morph)",
      props.state === "broken"
        ? "bg-destructive scale-x-[.72] rounded-xs"
        : "bg-(--material-accent)",
    );
  return (
    <>
      <Node end={props.start} size={props.size} />
      <span
        aria-hidden="true"
        data-slot="connection-line-wire"
        class="relative mx-1.5 flex h-[3px] flex-1 overflow-x-clip"
      >
        <span data-slot="connection-line-half" class={cn("origin-left rounded-l-xs", half())} />
        <span data-slot="connection-line-half" class={cn("origin-right rounded-r-xs", half())} />
        <Show when={props.state === "connecting"}>
          <span
            data-slot="connection-line-glint"
            class={cn(
              GLINT,
              "animate-[connection-line-glint_0.8s_linear_infinite]",
              props.paused && "animate-none",
            )}
          />
        </Show>
        <Show when={props.state === "connected"}>
          <span
            data-slot="connection-line-glint"
            class={cn(
              GLINT,
              "animate-[connection-line-glint_2.4s_linear]",
              props.paused && "animate-none",
            )}
          />
        </Show>
      </span>
      <Node end={props.end} size={props.size} ringed={props.state === "broken"} />
    </>
  );
}

/**
 * The link between two ends, whole and lit with one passing glint when connected, glinting on while connecting, broken and red when broken.
 * With `onPress` it is one button named by `pressLabel`; without, a picture with the same name.
 */
export function ConnectionLine(props: {
  state: "connected" | "connecting" | "broken";
  start: ConnectionEnd;
  end: ConnectionEnd;
  onPress?: () => void;
  pressLabel: string;
  size?: "sm" | "md";
  class?: string;
  /** No glint while the host is out of sight; it passes once the host is back in view. */
  still?: boolean;
}) {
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
  const descriptionId = `connection-line-${createUniqueId()}`;
  const size = () => props.size ?? "md";
  const chrome = () =>
    cn("flex w-full items-center rounded-lg text-left outline-none", props.class);
  return (
    <Show
      when={props.onPress}
      fallback={
        <div
          role="img"
          aria-label={props.pressLabel}
          aria-describedby={descriptionId}
          data-slot="connection-line"
          data-state={props.state}
          class={chrome()}
        >
          <span id={descriptionId} data-slot="connection-line-description" class="sr-only">
            {props.start.label}, {props.end.label}
          </span>
          <Parts
            state={props.state}
            start={props.start}
            end={props.end}
            size={size()}
            paused={hidden() || props.still === true}
          />
        </div>
      }
    >
      {(onPress) => (
        <button
          type="button"
          aria-label={props.pressLabel}
          aria-describedby={descriptionId}
          data-slot="connection-line"
          data-state={props.state}
          class={cn(
            chrome(),
            "focus-visible:ring-ring/50 cursor-pointer touch-manipulation focus-visible:ring-[3px]",
          )}
          onClick={() => onPress()()}
        >
          <span id={descriptionId} data-slot="connection-line-description" class="sr-only">
            {props.start.label}, {props.end.label}
          </span>
          <Parts
            state={props.state}
            start={props.start}
            end={props.end}
            size={size()}
            paused={hidden() || props.still === true}
          />
        </button>
      )}
    </Show>
  );
}
