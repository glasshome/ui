import { type Component, omit, Show } from "solid-js";
import { type ComponentProps, type JSX } from "@solidjs/web";
import { ariaBool } from "../lib/aria.js";
import { Polymorphic } from "../lib/behavior/polymorphic.js";
import { DOCK_SLOT_SHAPE } from "../lib/dock-slot-classes.js";
import { DOCK_ARRIVE_MOTION, PRESS_DIP } from "../lib/motion-classes.js";
import { cn } from "../lib/utils.js";
import { DockCount, DockOpenMark } from "./dock-parts.js";
import { SelectionHighlight } from "./selection.js";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip.js";

export interface DockIconButtonProps extends ComponentProps<"button"> {
  icon: Component<{ class?: string }> | JSX.Element;
  label: string;
  isActive?: boolean;
  /** Wears the selection highlight: the active item, or the one a drag would land on. */
  lit?: boolean;
  badge?: number;
  /** Plays the arrival glow once. */
  arrived?: boolean;
  /** Edited by a press: draws a pencil after the icon, and the name before it. */
  open?: { name?: string; pressed?: boolean };
  /** Gives the ref that measures what `open` draws. */
  openRef?: () => (el: Element) => void;
}

export const DockIconButton: Component<DockIconButtonProps> = (props) => {
  // Kobalte's button root narrows `type`; Solid's ComponentProps<"button"> also
  // admits "menu", so it is split off rather than spread.
  const rest = omit(
    props,
    "icon",
    "label",
    "class",
    "isActive",
    "badge",
    "type",
    "lit",
    "arrived",
    "open",
    "openRef",
  );
  const pressed = () => {
    const open = props.open?.pressed;
    return open === undefined ? undefined : ariaBool(open);
  };
  const isElement = () => typeof props.icon !== "function";

  const icon = (
    <div
      data-slot="dock-item-icon"
      class={cn(
        "flex items-center justify-center transition-colors duration-(--duration-state)",
        props.lit ? "text-background" : "text-foreground",
        props.open && "w-(--dock-item) shrink-0",
      )}
    >
      {isElement() ? (
        (props.icon as JSX.Element)
      ) : (
        <Polymorphic
          defaultAs={props.icon as Component<{ class?: string }>}
          class="h-5 w-5 sm:h-6 sm:w-6"
        />
      )}
    </div>
  );

  return (
    <Tooltip openDelay={150} placement="top">
      <TooltipTrigger
        type="button"
        data-slot="dock-item"
        class={cn(
          "group hover:bg-foreground/10 relative isolate transition-[scale,background-color] duration-(--duration-micro)",
          DOCK_SLOT_SHAPE,
          PRESS_DIP,
          props.open && "justify-start",
          props.class,
        )}
        style={
          props.open ? { width: "calc(var(--dock-item) + var(--dock-open-extra))" } : undefined
        }
        aria-label={props.label}
        aria-current={props.isActive ? "page" : undefined}
        // oxlint-disable-next-line solid/aria-boolean-strings -- pressed() gives ariaBool or undefined; a conditional here stops the dock when the open item leaves
        aria-pressed={pressed()}
        data-lit={props.lit ? "" : undefined}
        data-arrived={props.arrived ? "" : undefined}
        {...rest}
      >
        <SelectionHighlight active={props.lit ?? false} />
        <Show when={props.arrived}>
          <span data-slot="dock-item-arrival" aria-hidden="true" class={DOCK_ARRIVE_MOTION} />
        </Show>
        {icon}
        <DockOpenMark open={props.open} lit={props.lit ?? false} measureRef={props.openRef?.()} />
        <DockCount count={props.badge ?? 0} />
      </TooltipTrigger>
      <TooltipContent class="hidden sm:block">{props.label}</TooltipContent>
    </Tooltip>
  );
};
