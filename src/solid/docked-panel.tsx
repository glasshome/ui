import { type JSX } from "@solidjs/web";
import { onSettled, Show } from "solid-js";
import { createDismiss } from "../lib/behavior/dismiss.js";
import { registerLayer } from "../lib/behavior/layer-stack.js";
import { Layer } from "../lib/behavior/layer.js";
import { watchMotion } from "../lib/behavior/presence.js";
import { usePortalMount } from "./portal-mount.js";
import { Z_CLASS } from "../lib/layers.js";
import { MOTION_EXIT_MS } from "../lib/motion-classes.js";
import {
  OVERLAY_SURFACE_GLASS_LG,
  OVERLAY_SURFACE_GLASS_MD,
  OVERLAY_SURFACE_OPAQUE,
} from "../lib/overlay-classes.js";
import { cn } from "../lib/utils.js";
import { attachDrag, leaveFromHere } from "./bottom-sheet/drag-controller.js";
import { watchKeyboard } from "./bottom-sheet/keyboard.js";
import type { SheetState } from "./bottom-sheet/state-machine.js";
import { createModalParts } from "./dialog-parts.js";
import { useUiText } from "./locale.js";

/* Non-modal: no scrim, no scroll lock, no focus trap, so the page behind stays
 * live. Below the width it docks from it is a sheet and a handle folds it to its
 * header; z-sheet keeps menus opened from inside it (z-overlay) above it. */
const PANEL = `fixed ${Z_CLASS.sheet} flex flex-col overflow-hidden text-popover-foreground animate-in fade-in duration-300 [&_[data-slot=docked-panel-footer]]:flex-row`;
const GRIP = "flex h-7 w-full shrink-0 items-center justify-center";
const DOCKS = {
  md: {
    panel:
      "max-md:inset-x-0 max-md:bottom-0 max-md:max-h-[min(60dvh,38rem)] max-md:rounded-t-2xl max-md:slide-in-from-bottom-8 md:inset-y-3 md:right-[var(--docked-panel-right,--spacing(3))] md:w-[var(--docked-panel-width,25rem)] md:rounded-2xl md:slide-in-from-right-8 max-md:data-[collapsed]:[&_[data-slot=docked-panel-body]]:hidden max-md:data-[collapsed]:[&_[data-slot=docked-panel-footer]]:hidden",
    glass: OVERLAY_SURFACE_GLASS_MD,
    handle: "md:hidden",
    from: "(min-width: 48rem)",
  },
  lg: {
    panel:
      "max-lg:inset-x-0 max-lg:bottom-0 max-lg:max-h-[min(60dvh,38rem)] max-lg:rounded-t-2xl max-lg:slide-in-from-bottom-8 lg:inset-y-3 lg:right-[var(--docked-panel-right,--spacing(3))] lg:w-[var(--docked-panel-width,25rem)] lg:rounded-2xl lg:slide-in-from-right-8 max-lg:data-[collapsed]:[&_[data-slot=docked-panel-body]]:hidden max-lg:data-[collapsed]:[&_[data-slot=docked-panel-footer]]:hidden",
    glass: OVERLAY_SURFACE_GLASS_LG,
    handle: "lg:hidden",
    from: "(min-width: 64rem)",
  },
};

/** A panel without it registers no layer, so it costs what it always did. */
function PanelDismiss(props: {
  panel: () => HTMLElement | undefined;
  onEscape?: () => void;
  onOutside?: () => void;
}) {
  const layer = registerLayer({
    element: () => props.panel(),
    open: () => true,
    kind: "popover",
    escape: () => props.onEscape !== undefined,
  });
  // A press also moves the focus, in the same task.
  let told = false;
  createDismiss({
    layer,
    escapeFrom: "document",
    outsidePress: () => props.onOutside !== undefined,
    focusOutside: () => props.onOutside !== undefined,
    onDismiss: (reason, event) => {
      if (reason === "escape") {
        if (!event.defaultPrevented) props.onEscape?.();
        return;
      }
      if (told) return;
      told = true;
      setTimeout(() => (told = false), 0);
      props.onOutside?.();
    },
  });
  return null;
}

const isMove = (e: Event) => "propertyName" in e && e.propertyName === "transform";

/** Gives `el` what a BottomSheet has under a finger: it follows a swipe down, and stands on the keyboard. */
function followFinger(el: HTMLElement, onAway: () => void): () => void {
  let state: SheetState = "open";
  let stopWatching: (() => void) | undefined;
  const arrive = (done: () => void) => {
    stopWatching = watchMotion(el, MOTION_EXIT_MS.sheet, done, isMove);
  };
  const rest = () => {
    state = "open";
    el.style.transition = "";
    el.style.transform = "";
  };
  el.setAttribute("data-sheet-content", "");
  const keyboard = watchKeyboard(el);
  const drag = attachDrag({
    el,
    getState: () => state,
    setState: (next) => {
      state = next;
      stopWatching?.();
      if (next === "snapping") arrive(rest);
    },
    requestClose: () => {
      state = "closing";
      stopWatching?.();
      leaveFromHere(el);
      arrive(() => {
        onAway();
        // An owner that keeps it open finds it back in its place.
        setTimeout(() => el.isConnected && rest(), 0);
      });
    },
  });
  return () => {
    stopWatching?.();
    drag.destroy();
    keyboard.destroy();
    rest();
    el.removeAttribute("data-sheet-content");
  };
}

function PanelSwipe(props: {
  panel: () => HTMLElement | undefined;
  docksFrom: string;
  onAway: () => void;
}) {
  onSettled(() => {
    const el = props.panel();
    if (!el) return;
    const docked = window.matchMedia(props.docksFrom);
    let stop: (() => void) | undefined;
    const follow = () => {
      stop?.();
      stop = docked.matches ? undefined : followFinger(el, () => props.onAway());
    };
    follow();
    docked.addEventListener("change", follow);
    return () => {
      docked.removeEventListener("change", follow);
      stop?.();
    };
  });
  return null;
}

export function DockedPanel(props: {
  open: boolean;
  "aria-label": string;
  /** Docked, the page shows through it, once it has arrived. */
  glass?: boolean;
  /** The window width from which it stands at the side; below it, a sheet. */
  docksFrom?: "md" | "lg";
  /** Its width while docked, any CSS length. */
  width?: string;
  /** Its distance from the right edge while docked, any CSS length. */
  right?: string;
  /** Escape from anywhere on the page, unless a layer above the panel takes it. */
  onEscape?: () => void;
  /** A press or a focus outside it, once per press. */
  onOutside?: () => void;
  /** Gives the sheet a grip and a swipe down that closes it; called once it has left. */
  onSwipeAway?: () => void;
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  class?: string;
  children: JSX.Element;
}) {
  const portalMount = usePortalMount();
  const text = useUiText();
  const docks = () => DOCKS[props.docksFrom ?? "md"];
  let panel: HTMLElement | undefined;
  return (
    <Layer mount={portalMount} when={props.open}>
      <aside
        ref={(el) => (panel = el)}
        data-slot="docked-panel"
        aria-label={props["aria-label"]}
        data-collapsed={props.collapsed ? "" : undefined}
        data-glass={props.glass ? "" : undefined}
        style={
          props.width || props.right
            ? { "--docked-panel-width": props.width, "--docked-panel-right": props.right }
            : undefined
        }
        class={cn(
          props.glass ? docks().glass : OVERLAY_SURFACE_OPAQUE,
          PANEL,
          docks().panel,
          props.class,
        )}
      >
        <Show when={props.glass}>
          <span data-slot="docked-panel-veil" aria-hidden="true" />
        </Show>
        <Show when={props.onCollapsedChange}>
          <button
            type="button"
            data-slot="docked-panel-handle"
            aria-label={
              props.collapsed ? text("ui.docked-panel.show") : text("ui.docked-panel.hide")
            }
            aria-expanded={props.collapsed ? "false" : "true"}
            class={`${GRIP} relative z-10 -mb-5 ${docks().handle}`}
            onClick={() => props.onCollapsedChange?.(!props.collapsed)}
          >
            <span class="bg-foreground/25 h-1.5 w-10 rounded-full" />
          </button>
        </Show>
        <Show when={props.onSwipeAway}>
          <div data-slot="docked-panel-grip" aria-hidden="true" class={`${GRIP} ${docks().handle}`}>
            <span class="bg-foreground/25 h-1.5 w-10 rounded-full" />
          </div>
          <PanelSwipe
            panel={() => panel}
            docksFrom={docks().from}
            onAway={() => props.onSwipeAway?.()}
          />
        </Show>
        {props.children}
        <Show when={props.onEscape || props.onOutside}>
          <PanelDismiss panel={() => panel} onEscape={props.onEscape} onOutside={props.onOutside} />
        </Show>
      </aside>
    </Layer>
  );
}

const {
  Header: DockedPanelHeader,
  Body: DockedPanelBody,
  Footer: DockedPanelFooter,
} = createModalParts("docked-panel");

export { DockedPanelBody, DockedPanelFooter, DockedPanelHeader };
