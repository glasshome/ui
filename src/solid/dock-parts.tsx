import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { DOCK_SLOT_SHAPE } from "../lib/dock-slot-classes.js";
import { PRESS_DIP } from "../lib/motion-classes.js";
import { cn } from "../lib/utils.js";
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
