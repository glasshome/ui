import { type Accessor, type Component, createRenderEffect, createSignal } from "solid-js";
import type { JSX } from "@solidjs/web";
import { focusedIn } from "../lib/behavior/focus-scope.js";
import { cn } from "../lib/utils.js";
import type { DockPlacement } from "./dock-paging.js";

/** Marks the reveal aria-hidden once focus has left it, so assistive tech never loses a focused element. */
function createCompanionHidden(
  open: Accessor<boolean>,
  reveal: Accessor<HTMLElement | undefined>,
): void {
  createRenderEffect(
    () => [open(), reveal()] as const,
    ([isOpen, el]) => {
      if (!el) return;
      if (isOpen) return el.removeAttribute("aria-hidden");
      const held = focusedIn(el);
      if (held instanceof HTMLElement && el.contains(held)) held.blur();
      el.setAttribute("aria-hidden", "true");
    },
  );
}

const UP = "grid-rows-[0fr] data-[open]:grid-rows-[1fr]";

/* 60rem of the dock's own room holds both units in a row. The negative margins take back the room the glass's shadow is drawn in. */
const ACROSS = {
  reveal:
    "w-full justify-items-center @min-[60rem]:-mr-6 @min-[60rem]:w-auto @min-[60rem]:grid-rows-[1fr] @min-[60rem]:grid-cols-[0fr] @min-[60rem]:data-[open]:grid-cols-[1fr]",
  clip: "@min-[60rem]:-my-6 @min-[60rem]:py-6 @min-[60rem]:pr-6",
  measured: "@min-[60rem]:w-max @min-[60rem]:p-0 @min-[60rem]:pl-3",
  // As tall as the dock.
  glass: "@min-[60rem]:h-(--dock-thick)",
};

/** The dock's second glass unit, grown out of the dock: over or under it, or beside it in one row. */
export const DockCompanion: Component<{
  open: boolean;
  placement: DockPlacement;
  /** In one row with the dock where the dock's room holds both. */
  beside: boolean;
  surface: JSX.ClassValue;
  measureRef: (el: Element) => void;
  children: JSX.Element;
}> = (props) => {
  const [reveal, setReveal] = createSignal<HTMLDivElement>();
  createCompanionHidden(() => props.open, reveal);
  const vertical = () => props.placement !== "bottom";
  return (
    <div
      data-slot="dock-companion-reveal"
      data-open={props.open ? "" : undefined}
      ref={setReveal}
      inert={!props.open}
      class={cn(
        "grid shrink-0 opacity-0 transition-[grid-template-rows,grid-template-columns,opacity] duration-(--duration-micro) ease-(--ease-contract) data-[open]:opacity-100 data-[open]:duration-(--duration-expand) data-[open]:ease-(--ease-expand)",
        UP,
        props.beside && ACROSS.reveal,
        // Takes the dock's width instead of widening it.
        vertical() && "self-stretch [contain:inline-size]",
      )}
    >
      <div class={cn("min-h-0 min-w-0 overflow-hidden", props.beside && ACROSS.clip)}>
        <div
          ref={props.measureRef}
          class={cn(vertical() ? "pt-2" : "px-2 pt-2 pb-1", props.beside && ACROSS.measured)}
        >
          <div
            data-slot="dock-companion"
            data-placement={props.placement}
            class={cn(
              "pointer-events-auto flex items-center gap-1 rounded-xl p-1.5",
              vertical() ? "w-full flex-col" : "w-max",
              props.beside && ACROSS.glass,
              props.surface,
            )}
          >
            {props.children}
          </div>
        </div>
      </div>
    </div>
  );
};
