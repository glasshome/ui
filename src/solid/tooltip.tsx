import {
  type Accessor,
  type Component,
  createContext,
  createUniqueId,
  onCleanup,
  onSettled,
  omit,
  createEffect,
  merge,
} from "solid-js";
import { createSlot } from "../lib/behavior/slot.js";
import { useRequired } from "../lib/context.js";
import { type ComponentProps, type JSX, type ValidComponent } from "@solidjs/web";
import { Layer } from "../lib/behavior/layer.js";
import { createAnchored } from "../lib/behavior/anchored.js";
import { createControllableSignal } from "../lib/behavior/controllable.js";
import { createDismiss } from "../lib/behavior/dismiss.js";
import { registerLayer } from "../lib/behavior/layer-stack.js";
import { Polymorphic } from "../lib/behavior/polymorphic.js";
import { createPresence } from "../lib/behavior/presence.js";
import type { Align, Side } from "../lib/anchor-placement.js";
import { MOTION_EXIT_MS, OVERLAY_MOTION } from "../lib/motion-classes.js";
import { FLOATING_PANEL } from "../lib/overlay-classes.js";
import { cn } from "../lib/utils.js";
import { usePortalMount } from "./portal-mount.js";
import { forwardRef } from "../lib/behavior/solid.js";

type Placement = Side | `${Side}-${Exclude<Align, "center">}`;

interface TooltipRootProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: Placement;
  gutter?: number;
  openDelay?: number;
  closeDelay?: number;
  children?: JSX.Element;
}

interface TooltipContentProps extends ComponentProps<"div"> {}

interface TooltipContextValue {
  id: string;
  open: Accessor<boolean>;
  trigger: Accessor<HTMLElement | undefined>;
  setTrigger: (el: HTMLElement | undefined) => void;
  releaseTrigger: (el: HTMLElement) => void;
  side: Accessor<Side>;
  align: Accessor<Align>;
  gutter: Accessor<number>;
  show: (delayed: boolean) => void;
  hide: (delayed: boolean) => void;
  hold: () => void;
}

const TooltipContext = createContext<TooltipContextValue>();

const useTooltip = (): TooltipContextValue => {
  const ctx = useRequired(TooltipContext, "Tooltip parts", "Tooltip");
  return ctx;
};

const OPEN_DELAY_MS = 700;
const CLOSE_DELAY_MS = 100;

const ORIGIN_BY_SIDE =
  "data-[side=bottom]:origin-top data-[side=top]:origin-bottom data-[side=left]:origin-right data-[side=right]:origin-left";

const TooltipRoot: Component<TooltipRootProps> = (props) => {
  const [open, setOpen] = createControllableSignal<boolean>({
    value: () => props.open,
    defaultValue: () => props.defaultOpen ?? false,
    onChange: (next) => props.onOpenChange?.(next),
  });
  const [trigger, setTrigger, releaseTrigger] = createSlot<HTMLElement>();
  const placement = () => (props.placement ?? "bottom").split("-") as [Side, Align?];
  let timer: ReturnType<typeof setTimeout> | undefined;
  const hold = () => clearTimeout(timer);
  const schedule = (next: boolean, delay: number) => {
    hold();
    if (delay <= 0) setOpen(next);
    else timer = setTimeout(() => setOpen(next), delay);
  };
  onCleanup(hold);

  const value: TooltipContextValue = {
    id: createUniqueId(),
    open,
    trigger,
    setTrigger,
    releaseTrigger,
    side: () => placement()[0],
    align: () => placement()[1] ?? "center",
    gutter: () => props.gutter ?? 6,
    show: (delayed) => schedule(true, delayed ? (props.openDelay ?? OPEN_DELAY_MS) : 0),
    hide: (delayed) => schedule(false, delayed ? (props.closeDelay ?? CLOSE_DELAY_MS) : 0),
    hold,
  };
  return <TooltipContext value={value}>{props.children}</TooltipContext>;
};

type TooltipTriggerProps<T extends ValidComponent> = { as?: T } & Omit<ComponentProps<T>, "as">;

function TooltipTrigger<T extends ValidComponent = "button">(
  props: TooltipTriggerProps<T>,
): JSX.Element {
  const ctx = useTooltip();
  const rest = omit(props as TooltipTriggerProps<ValidComponent>, "as", "ref", "aria-describedby");
  let pressed = false;

  let own: HTMLElement | undefined;
  onCleanup(() => own && ctx.releaseTrigger(own));
  onSettled(() => () => ctx.hide(false));

  createEffect(ctx.trigger, (el) => {
    if (!el) return;
    const mouseLike = (e: PointerEvent) => e.pointerType !== "touch";
    const enter = (e: PointerEvent) => mouseLike(e) && ctx.show(true);
    const leave = (e: PointerEvent) => mouseLike(e) && ctx.hide(true);
    const press = () => {
      pressed = true;
      ctx.hide(false);
    };
    const focus = () => {
      if (!pressed) ctx.show(false);
    };
    const blur = () => {
      pressed = false;
      ctx.hide(false);
    };
    const key = () => {
      pressed = false;
    };
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointerdown", press);
    el.addEventListener("focus", focus);
    el.addEventListener("blur", blur);
    el.addEventListener("keydown", key);
    return () => {
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointerdown", press);
      el.removeEventListener("focus", focus);
      el.removeEventListener("blur", blur);
      el.removeEventListener("keydown", key);
    };
  });

  return (
    <Polymorphic
      {...merge({ "data-slot": "tooltip-trigger" }, rest, {
        as: props.as,
        defaultAs: "button" as ValidComponent,
        ref: (el: HTMLElement) => {
          own = el;
          ctx.setTrigger(el);
          forwardRef(() => props.ref, el);
        },
        get "aria-describedby"() {
          return (
            [props["aria-describedby"], ctx.open() ? ctx.id : undefined]
              .filter(Boolean)
              .join(" ") || undefined
          );
        },
      })}
    />
  );
}

const TooltipContent: Component<TooltipContentProps> = (props) => {
  const ctx = useTooltip();
  const others = omit(props, "class", "ref");
  const [panel, setPanel, releasePanel] = createSlot<HTMLElement>();
  const presence = createPresence({
    present: ctx.open,
    element: panel,
    exitMs: MOTION_EXIT_MS.overlay,
  });

  const layer = registerLayer({
    element: panel,
    open: presence.mounted,
    kind: "tooltip",
    escape: () => true,
    topLayer: "manual",
  });
  createDismiss({ layer, outsidePress: () => false, onDismiss: () => ctx.hide(false) });
  createAnchored({
    anchor: ctx.trigger,
    floating: panel,
    open: ctx.open,
    side: ctx.side,
    align: ctx.align,
    offset: ctx.gutter,
  });

  const portalMount = usePortalMount();
  const Panel: Component = () => {
    let own: HTMLElement | undefined;
    onCleanup(() => own && releasePanel(own));
    return (
      <div
        {...others}
        ref={(el) => {
          own = el;
          setPanel(el);
          forwardRef(() => props.ref, el);
        }}
        id={ctx.id}
        role="tooltip"
        data-slot="tooltip-content"
        data-expanded={ctx.open() ? "" : undefined}
        data-closed={ctx.open() ? undefined : ""}
        onPointerEnter={ctx.hold}
        onPointerLeave={() => ctx.hide(true)}
        class={cn(
          FLOATING_PANEL,
          OVERLAY_MOTION,
          ORIGIN_BY_SIDE,
          "overflow-hidden px-3 py-1.5 text-xs",
          props.class,
        )}
      />
    );
  };

  return (
    <Layer mount={portalMount} when={presence.mounted()}>
      <Panel />
    </Layer>
  );
};

const Tooltip = Object.assign(TooltipRoot, {
  Trigger: TooltipTrigger,
  Content: TooltipContent,
});

export { Tooltip, TooltipContent, TooltipTrigger };
