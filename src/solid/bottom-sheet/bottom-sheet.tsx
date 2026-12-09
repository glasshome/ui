import {
  type Component,
  createContext,
  createEffect,
  createMemo,
  createRenderEffect,
  createSignal,
  onCleanup,
  type ParentComponent,
  omit,
  untrack,
} from "solid-js";
import { useRequired } from "../../lib/context.js";
import { type ComponentProps, type JSX, type ValidComponent } from "@solidjs/web";
import { Layer } from "../../lib/behavior/layer.js";
import { Polymorphic } from "../../lib/behavior/polymorphic.js";
import { usePortalMount } from "../portal-mount.js";
import { createControllableSignal } from "../../lib/behavior/controllable.js";
import { Z } from "../../lib/layers.js";
import { SHEET_LAYER_ROOT } from "../../lib/overlay-classes.js";
import {
  OVERLAY_SURFACE_OPAQUE,
  SCRIM_CONTAIN,
  SCROLL_CONTAIN,
} from "../../lib/overlay-classes.js";
import { coverNow } from "../../lib/page-cover.js";
import { callEventHandler } from "../../lib/behavior/solid.js";
import { cn } from "../../lib/utils.js";
import { type MotionEvent, watchMotion } from "../../lib/behavior/presence.js";
import { MOTION_EXIT_MS } from "../../lib/motion-classes.js";
import {
  createModalLabels,
  createModalParts,
  MODAL_DESCRIPTION,
  MODAL_MAX_H,
  MODAL_TITLE,
  ModalLabelsProvider,
  useModalLabels,
} from "../dialog-parts.js";
import { attachDrag } from "./drag-controller.js";
import { createDismiss } from "../../lib/behavior/dismiss.js";
import { createFocusScope, type InitialFocus } from "../../lib/behavior/focus-scope.js";
import { createHideOutside } from "../../lib/behavior/hide-outside.js";
import { inside, layerStack, registerLayer } from "../../lib/behavior/layer-stack.js";
import { watchKeyboard } from "./keyboard.js";
import { assertTransition, followOpen, type SheetState } from "./state-machine.js";

interface BottomSheetContextValue {
  state: () => SheetState;
  setState: (next: SheetState) => void;
  open: () => boolean;
  setOpen: (next: boolean) => void;
  dismissible: () => boolean;
  keep: () => boolean;
  dormant: () => boolean;
  contentRef: () => HTMLDivElement | undefined;
  setContentRef: (el: HTMLDivElement | undefined) => void;
}

const isSheetMotion = (e: MotionEvent) =>
  "animationName" in e
    ? e.animationName === "bs-slide-up" || e.animationName === "bs-slide-down"
    : e.propertyName === "transform";

const BottomSheetContext = createContext<BottomSheetContextValue>();

function useBottomSheetContext(): BottomSheetContextValue {
  const ctx = useRequired(BottomSheetContext, "BottomSheet parts", "BottomSheet");
  return ctx;
}

interface BottomSheetRootProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  dismissible?: boolean;
  /** Stays mounted and dormant after it closes, so the next open shows the same nodes instead of building them. */
  keep?: boolean;
  children: JSX.Element;
}

const BottomSheet: ParentComponent<BottomSheetRootProps> = (props) => {
  const [open, setOpen] = createControllableSignal<boolean>({
    value: () => props.open,
    defaultValue: () => props.defaultOpen ?? false,
    onChange: (next) => props.onOpenChange?.(next),
  });
  // The signal lags until flush; a transition checks against the last write.
  let written: SheetState = "closed";
  const [state, setStateRaw] = createSignal<SheetState>((prev?: SheetState) => {
    const current = prev ?? "closed";
    const next = followOpen(current, open());
    assertTransition(current, next);
    written = next;
    return next;
  });
  const [contentRef, setContentRef] = createSignal<HTMLDivElement | undefined>(undefined);

  const setState = (next: SheetState) => {
    assertTransition(written, next);
    written = next;
    setStateRaw(next);
  };

  const dismissible = () => props.dismissible !== false;
  const keep = () => props.keep ?? false;
  const dormant = () => state() === "closed" && keep();

  return (
    <BottomSheetContext
      value={{
        state,
        setState,
        open,
        setOpen,
        dismissible,
        keep,
        dormant,
        contentRef,
        setContentRef,
      }}
    >
      {props.children}
    </BottomSheetContext>
  );
};

/* A button by default; rendered as a link it takes the anchor's own props. */
type SheetButtonProps = ComponentProps<"button"> &
  Partial<Pick<ComponentProps<"a">, "href" | "target" | "rel">> & { as?: ValidComponent };

const BottomSheetTrigger: ParentComponent<SheetButtonProps> = (props) => {
  const rest = omit(props, "children", "onClick", "as");
  const ctx = useBottomSheetContext();
  return (
    <Polymorphic
      defaultAs="button"
      as={props.as}
      data-slot="bottom-sheet-trigger"
      aria-haspopup="dialog"
      aria-expanded={ctx.open() ? "true" : "false"}
      onClick={(event: MouseEvent & { currentTarget: HTMLButtonElement; target: Element }) => {
        callEventHandler(event, props.onClick);
        ctx.setOpen(true);
      }}
      {...rest}
    >
      {props.children}
    </Polymorphic>
  );
};

interface BottomSheetPortalProps {
  children: JSX.Element;
  mount?: Element;
}

const BottomSheetPortal: Component<BottomSheetPortalProps> = (props) => {
  const ctx = useBottomSheetContext();
  const portalMount = usePortalMount();
  const mounted = () => ctx.state() !== "closed" || ctx.keep();
  const [root, setRoot] = createSignal<HTMLDivElement>();
  createRenderEffect(
    () => [root(), ctx.dormant()] as const,
    ([el, dormant]) => {
      el?.toggleAttribute("data-dormant", dormant);
    },
  );
  return (
    <Layer
      mount={props.mount ?? portalMount}
      when={mounted()}
      class={SHEET_LAYER_ROOT}
      ref={setRoot}
    >
      {props.children}
    </Layer>
  );
};

const BottomSheetOverlay: Component<ComponentProps<"div">> = (props) => {
  const rest = omit(props, "class");
  const ctx = useBottomSheetContext();

  const dataState = () => {
    const s = ctx.state();
    if (s === "closing") return "closing";
    if (s === "opening" || s === "closed") return s;
    return "open";
  };

  return (
    <div
      data-slot="bottom-sheet-overlay"
      data-sheet-overlay=""
      data-state={dataState()}
      aria-hidden="true"
      class={cn(
        `fixed inset-0 touch-none bg-black/80 transition-opacity duration-300 ease-out ${SCRIM_CONTAIN}`,
        "data-[state=closing]:opacity-0 data-[state=open]:opacity-100",
        props.class,
      )}
      style={{ "z-index": Z.sheet }}
      {...rest}
    />
  );
};

interface BottomSheetContentProps extends ComponentProps<"div"> {
  initialFocus?: InitialFocus;
  /** Draws the grab handle as the content's first child. */
  withHandle?: boolean;
}

const BottomSheetContent: ParentComponent<BottomSheetContentProps> = (props) => {
  const rest = omit(
    props,
    "class",
    "children",
    "initialFocus",
    "aria-label",
    "style",
    "withHandle",
  );
  const withHandle = untrack(() => props.withHandle);
  const ctx = useBottomSheetContext();
  const labels = createModalLabels();
  let el: HTMLDivElement | undefined;

  const present = createMemo(() => ctx.state() !== "closed");

  createEffect(present, (on) => {
    if (on && el) return coverNow(el);
    // Kept, the panel outlives the close, so whatever it opened closes with it.
    const panel = el;
    if (on || !panel || !untrack(ctx.keep)) return;
    for (const layer of untrack(() => [...layerStack.layers()].reverse())) {
      if (untrack(() => inside(panel, layer.trigger()) || inside(panel, layer.element())))
        layer.dismiss?.();
    }
  });

  const clearAnimInline = () => {
    if (!el) return;
    el.style.transition = "";
    el.style.animation = "";
    el.style.transform = "";
  };

  createEffect(ctx.state, (s) => {
    if (s !== "opening" && s !== "closing" && s !== "snapping") return;
    const node = el;
    if (!node) return;
    return watchMotion(
      node,
      MOTION_EXIT_MS.sheet,
      () => {
        if (s === "opening") ctx.setState("open");
        else {
          ctx.setState(s === "snapping" ? "open" : ctx.open() ? "opening" : "closed");
          clearAnimInline();
        }
      },
      isSheetMotion,
    );
  });

  createEffect(ctx.contentRef, (node) => {
    if (!node) return;
    const handle = attachDrag({
      el: node,
      getState: ctx.state,
      setState: ctx.setState,
      requestClose: () => ctx.setOpen(false),
    });
    return () => handle.destroy();
  });

  createEffect(
    () => (present() ? ctx.contentRef() : undefined),
    (node) => {
      if (!node) return;
      const handle = watchKeyboard(node);
      return () => handle.destroy();
    },
  );

  const handle = registerLayer({
    element: ctx.contentRef,
    open: ctx.open,
    kind: "modal",
    escape: ctx.dismissible,
    dismiss: () => ctx.setOpen(false),
  });

  createHideOutside({ layer: handle, active: ctx.open });

  createFocusScope({
    container: ctx.contentRef,
    active: () => ctx.state() !== "closed" && ctx.state() !== "closing",
    trapped: () => true,
    initialFocus: props.initialFocus ?? "container",
  });

  createDismiss({
    layer: handle,
    outsidePress: ctx.dismissible,
    onDismiss: (reason) => {
      if (reason === "outside-press" && ctx.state() !== "open") return;
      ctx.setOpen(false);
    },
  });

  const setRef = (node: HTMLDivElement) => {
    el = node;
    ctx.setContentRef(node);
  };

  onCleanup(() => {
    ctx.setContentRef(undefined);
  });

  const prefersReducedMotion = () =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <ModalLabelsProvider value={labels}>
      <div
        {...rest}
        ref={setRef}
        role={ctx.dormant() ? undefined : "dialog"}
        aria-modal={ctx.dormant() ? undefined : "true"}
        aria-label={labels.labelledBy() ? undefined : props["aria-label"]}
        aria-labelledby={labels.labelledBy()}
        aria-describedby={labels.describedBy()}
        tabindex={-1}
        data-slot="bottom-sheet-content"
        data-sheet-content=""
        data-state={ctx.state()}
        data-reduced-motion={prefersReducedMotion() ? "" : undefined}
        style={{
          ...(typeof props.style === "object" ? props.style : {}),
          "z-index": Z.sheet,
          "will-change": "transform",
          "touch-action": "none",
          "-webkit-tap-highlight-color": "transparent",
        }}
        class={cn(
          "bs-content",
          `fixed inset-x-0 bottom-0 flex ${MODAL_MAX_H} flex-col ${SCROLL_CONTAIN} overflow-hidden rounded-t-xl ${OVERLAY_SURFACE_OPAQUE} outline-none [--glass-edge:transparent]`,
          props.class,
        )}
      >
        {withHandle && <BottomSheetHandle />}
        {props.children}
      </div>
    </ModalLabelsProvider>
  );
};

const BottomSheetHandle: Component<ComponentProps<"div">> = (props) => {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="bottom-sheet-handle"
      data-sheet-handle=""
      aria-hidden="true"
      class={cn(
        "flex h-8 w-full shrink-0 touch-none items-center justify-center select-none",
        props.class,
      )}
      {...rest}
    >
      <div class="bg-muted-foreground/30 h-1.5 w-12 rounded-full" />
    </div>
  );
};

/* Only the Body: a titled, footed sheet is a ResponsiveDialog, which renders
 * its own Header and Footer around this same surface. */
const { Body: BottomSheetBody } = createModalParts("bottom-sheet");

const BottomSheetTitle: Component<ComponentProps<"h2">> = (props) => {
  const rest = omit(props, "class");
  const labels = useModalLabels();
  const id = () => rest.id || labels?.titleId;
  createEffect(id, (value) => {
    return labels?.registerTitle(value);
  });
  return (
    <h2 data-slot="bottom-sheet-title" id={id()} class={cn(MODAL_TITLE, props.class)} {...rest} />
  );
};

const BottomSheetDescription: Component<ComponentProps<"p">> = (props) => {
  const rest = omit(props, "class");
  const labels = useModalLabels();
  const id = () => rest.id || labels?.descriptionId;
  createEffect(id, (value) => {
    return labels?.registerDescription(value);
  });
  return (
    <p
      data-slot="bottom-sheet-description"
      id={id()}
      class={cn(MODAL_DESCRIPTION, props.class)}
      {...rest}
    />
  );
};

const BottomSheetClose: ParentComponent<SheetButtonProps> = (props) => {
  const rest = omit(props, "children", "onClick", "as");
  const ctx = useBottomSheetContext();
  return (
    <Polymorphic
      defaultAs="button"
      as={props.as}
      data-slot="bottom-sheet-close"
      onClick={(event: MouseEvent & { currentTarget: HTMLButtonElement; target: Element }) => {
        callEventHandler(event, props.onClick);
        ctx.setOpen(false);
      }}
      {...rest}
    >
      {props.children}
    </Polymorphic>
  );
};

export {
  BottomSheet,
  BottomSheetBody,
  BottomSheetClose,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetHandle,
  BottomSheetOverlay,
  BottomSheetPortal,
  BottomSheetTitle,
  BottomSheetTrigger,
};
