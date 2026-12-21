import { createEffect, createSignal, Show } from "solid-js";
import { cn } from "../lib/utils.js";
import { Icon } from "./icon.js";

type ConnectionEnd = { icon: string; label: string };

const NODE_SIZE = { sm: "size-7", md: "size-10" } as const;

function Node(props: { end: ConnectionEnd; size: "sm" | "md"; ringed?: boolean }) {
  return (
    <span
      data-slot="connection-line-node"
      title={props.end.label}
      class={cn(
        "bg-foreground/10 text-foreground ring-border grid shrink-0 place-items-center rounded-[30%] ring-1 transition-shadow duration-300 ring-inset",
        NODE_SIZE[props.size],
        props.ringed && "ring-destructive ring-[1.5px]",
      )}
    >
      <Icon icon={props.end.icon} width="52%" height="52%" />
    </span>
  );
}

function Parts(props: {
  state: string;
  start: ConnectionEnd;
  end: ConnectionEnd;
  size: "sm" | "md";
}) {
  const half = cn(
    "group-data-[state=broken]/connection-line:bg-destructive h-full flex-1 rounded-xs bg-(--material-accent) transition-[transform,background-color] duration-[450ms] ease-(--ease-expand) group-data-[state=broken]/connection-line:scale-x-[.72]",
  );
  return (
    <>
      <Node end={props.start} size={props.size} />
      <span
        aria-hidden="true"
        data-slot="connection-line-wire"
        class="relative mx-1.5 flex h-[3px] flex-1 overflow-x-clip"
      >
        <span data-slot="connection-line-half" class={cn(half, "origin-left")} />
        <span data-slot="connection-line-half" class={cn(half, "origin-right")} />
        <Show when={props.state !== "broken"}>
          <span data-slot="connection-line-glint" />
        </Show>
      </span>
      <Node end={props.end} size={props.size} ringed={props.state === "broken"} />
    </>
  );
}

/**
 * The link between two ends, whole and lit when connected, glinting while connecting, broken and red when broken.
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
  const size = () => props.size ?? "md";
  const chrome = () =>
    cn(
      "group/connection-line flex w-full items-center rounded-lg text-left outline-none",
      props.class,
    );
  return (
    <Show
      when={props.onPress}
      fallback={
        <div
          role="img"
          aria-label={props.pressLabel}
          data-slot="connection-line"
          data-state={props.state}
          data-paused={hidden() ? "" : undefined}
          class={chrome()}
        >
          <Parts state={props.state} start={props.start} end={props.end} size={size()} />
        </div>
      }
    >
      {(onPress) => (
        <button
          type="button"
          aria-label={props.pressLabel}
          data-slot="connection-line"
          data-state={props.state}
          data-paused={hidden() ? "" : undefined}
          class={cn(
            chrome(),
            "focus-visible:ring-ring/50 cursor-pointer touch-manipulation focus-visible:ring-[3px]",
          )}
          onClick={() => onPress()()}
        >
          <Parts state={props.state} start={props.start} end={props.end} size={size()} />
        </button>
      )}
    </Show>
  );
}
