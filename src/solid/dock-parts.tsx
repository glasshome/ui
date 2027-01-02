import { type Component, createMemo, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { DOCK_SLOT_SHAPE } from "../lib/dock-slot-classes.js";
import { HOLD_MOTION, PRESS_DIP } from "../lib/motion-classes.js";
import { cn } from "../lib/utils.js";
import { Badge } from "./badge.js";
import { Icon } from "./icon.js";
import { useUiText } from "./locale.js";

/** What stands before the items, with a rule between. */
export const DockLead: Component<{
  vertical: boolean;
  measureRef: (el: Element) => void;
  children: JSX.Element;
}> = (props) => (
  <div
    ref={props.measureRef}
    data-slot="dock-lead"
    class={cn(
      "flex shrink-0 items-center gap-0.5 sm:gap-1",
      props.vertical ? "flex-col pb-1 sm:pb-2" : "pr-1 sm:pr-2",
    )}
  >
    {props.children}
    <span
      aria-hidden="true"
      class={cn("bg-foreground/15 rounded-full", props.vertical ? "h-px w-6" : "h-6 w-px")}
    />
  </div>
);

/** The plus after the last item. */
export const DockAddSlot: Component<{
  /** Drawn as an empty slot, beside items that wear a remove badge. */
  dashed: boolean;
  snaps: boolean;
  order: number;
  onAdd: () => void;
}> = (props) => {
  const text = useUiText();
  return (
    <button
      type="button"
      data-slot="dock-add"
      aria-label={text("ui.dock.add")}
      onClick={() => props.onAdd()}
      style={{ order: props.order }}
      class={cn(
        "shrink-0 transition-colors duration-(--duration-state)",
        props.dashed
          ? "text-muted-foreground border-foreground/30 hover:text-foreground hover:border-foreground/60 border-2 border-dashed"
          : "text-foreground hover:bg-foreground/10",
        DOCK_SLOT_SHAPE,
        PRESS_DIP,
        props.snaps && "snap-start",
      )}
    >
      <Icon icon="lucide:plus" width={20} height={20} />
    </button>
  );
};

/** The fill that grows under a held finger and drains where it grew. */
export const DockHoldFill: Component<{
  hold: { x: number; y: number; fired: boolean } | null | undefined;
  size: ResizeObserverSize | undefined;
}> = (props) => {
  // The drain plays where the fill grew, so the point outlives the hold.
  const point = createMemo<{ x: number; y: number; r: number }>((drained) => {
    const h = props.hold;
    if (!h) return drained ?? { x: 0, y: 0, r: 0 };
    const w = props.size?.inlineSize ?? 0;
    const ht = props.size?.blockSize ?? 0;
    // Reaches the farthest corner exactly at full scale, so the fill ends as the hold does.
    return {
      x: h.x,
      y: h.y,
      r: Math.hypot(Math.max(h.x, w - h.x), Math.max(h.y, ht - h.y)),
    };
  });
  return (
    <div
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]"
    >
      <span
        data-slot="dock-flood"
        data-hold={props.hold && !props.hold.fired ? "" : undefined}
        data-fired={props.hold?.fired ? "" : undefined}
        class={cn(
          "bg-primary/45 absolute -translate-x-1/2 -translate-y-1/2 rounded-full",
          HOLD_MOTION,
        )}
        style={{
          left: `${point().x}px`,
          top: `${point().y}px`,
          width: `${point().r * 2}px`,
          height: `${point().r * 2}px`,
        }}
      />
    </div>
  );
};

/** The minus on an item that can leave the dock. */
export const DockRemoveBadge: Component<{ name: string; onRemove: () => void }> = (props) => {
  const text = useUiText();
  return (
    <button
      type="button"
      data-slot="dock-item-remove"
      aria-label={text("ui.dock.remove", { name: props.name })}
      onClick={() => props.onRemove()}
      class={cn(
        "bg-card border-foreground/25 text-destructive absolute top-0 left-0 z-10 flex size-5 items-center justify-center rounded-full border shadow-sm",
        "before:absolute before:-top-2 before:right-0 before:bottom-0 before:-left-2",
      )}
    >
      <Icon icon="lucide:minus" width={12} height={12} />
    </button>
  );
};

/** What a press that edits adds to its item: the name where there is room, and a pencil. */
export const DockOpenMark: Component<{
  open: { name?: string } | undefined;
  lit: boolean;
  measureRef: ((el: Element) => void) | undefined;
}> = (props) => (
  <Show when={props.open}>
    <span data-slot="dock-open">
      <span
        ref={props.measureRef}
        class={cn(
          "flex w-max items-center gap-2 pr-2",
          props.lit ? "text-background" : "text-foreground",
        )}
      >
        <Show when={props.open?.name}>
          <span data-slot="dock-open-name" class="max-w-30 truncate text-sm font-semibold">
            {props.open?.name}
          </span>
        </Show>
        <Icon icon="lucide:pencil" width={15} height={15} />
      </span>
    </span>
    <span
      data-slot="dock-open-corner"
      class="bg-background text-foreground absolute right-0.5 bottom-0.5 grid h-4 place-items-center overflow-hidden rounded-full"
    >
      <Icon icon="lucide:pencil" width={10} height={10} />
    </span>
  </Show>
);

/** What waits behind an item, drawn inside its box: an overhanging badge widens the strip past its room. */
export const DockCount: Component<{ count: number }> = (props) => {
  const text = useUiText();
  return (
    <Show when={props.count > 0}>
      <Badge
        role="status"
        tone="var(--primary)"
        class="absolute top-0 right-0 h-4 min-w-4 justify-center px-1 pt-0.5 pb-0 font-mono text-xs leading-none font-medium tabular-nums"
        aria-label={text("ui.dock.pending", { count: props.count })}
      >
        {props.count > 9 ? "9+" : props.count}
      </Badge>
    </Show>
  );
};
