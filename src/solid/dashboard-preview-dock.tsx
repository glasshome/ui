import { createMemo, createSignal, For, Show } from "solid-js";
import { type JSX } from "@solidjs/web";
import { claimKeys } from "../lib/behavior/claims.js";
import { createDrag, DRAG_CLAIM } from "../lib/behavior/range.js";
import { SECTION_ROW_SURFACE } from "../lib/card-classes.js";
import { cn } from "../lib/utils.js";

export type DockEdge = "bottom" | "left" | "right";
export type DockStyle = "floating" | "fixed" | "hidden";

export interface DashboardPreviewDock {
  edge: DockEdge;
  style: DockStyle;
}

const SQUARE = 44;
const PAD = 10;
const INSET = 12;
const THICK = SQUARE + PAD * 2;
const SQUARES = [0, 1, 2, 3];
const TAP_SLOP = 6;
const HANDLE_LONG = 120;
const HANDLE_THIN = 8;
/** Screen px around the handle bar along its length, so a finger finds its ends. */
const HANDLE_PAD = 18;
const TOUCH = 44;
const SMALLEST_SCALE = 0.01;

export const dockBand = (dock: DashboardPreviewDock): number =>
  dock.style === "hidden" ? 0 : THICK + INSET * (dock.style === "floating" ? 2 : 1);

const u = (n: number) => `calc(var(--dp-unit) * ${n})`;
const HANDLE_ACROSS = `max(${TOUCH}px, calc(${u(HANDLE_THIN)} + ${HANDLE_PAD * 2}px))`;
const HANDLE_ALONG = `calc(${u(HANDLE_LONG)} + ${HANDLE_PAD * 2}px)`;
const THIN_PAD = `calc((${HANDLE_ACROSS} - ${u(HANDLE_THIN)}) / 2)`;

const KEY_EDGE: Record<string, DockEdge> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowDown: "bottom",
};
const PRESS_KEYS = ["Enter", " "];
const KEY_CLAIM = `${DRAG_CLAIM} ${claimKeys([...Object.keys(KEY_EDGE), ...PRESS_KEYS])}`;

const PLACE: Record<DockStyle, Record<DockEdge, string>> = {
  floating: {
    bottom: "left-1/2 -translate-x-1/2",
    left: "top-1/2 -translate-y-1/2",
    right: "top-1/2 -translate-y-1/2",
  },
  hidden: {
    bottom: "left-1/2 -translate-x-1/2",
    left: "top-1/2 -translate-y-1/2",
    right: "top-1/2 -translate-y-1/2",
  },
  fixed: { bottom: "inset-x-0 bottom-0", left: "inset-y-0 left-0", right: "inset-y-0 right-0" },
};

const OFF_EDGE: Record<DockEdge, string> = {
  bottom: "translate-y-[160%]",
  left: "-translate-x-[160%]",
  right: "translate-x-[160%]",
};

const HANDLE: Record<DockEdge, string> = {
  bottom: "bottom-0 left-1/2 -translate-x-1/2",
  left: "left-0 top-1/2 -translate-y-1/2",
  right: "right-0 top-1/2 -translate-y-1/2",
};

const ZONE: Record<DockEdge, string> = {
  bottom: "inset-x-1/4 bottom-1.5 h-1.5",
  left: "inset-y-1/4 left-1.5 w-1.5",
  right: "inset-y-1/4 right-1.5 w-1.5",
};
const EDGES: DockEdge[] = ["bottom", "left", "right"];

const scaleOf = (rect: DOMRect, dock: DashboardPreviewDock) => {
  const bottom = dock.edge === "bottom";
  if (dock.style === "hidden") {
    const along = bottom ? rect.width : rect.height;
    return { px: (along - 2 * HANDLE_PAD) / HANDLE_LONG, inset: 0 };
  }
  const across = bottom ? rect.height : rect.width;
  return { px: across / THICK, inset: dock.style === "fixed" ? 0 : INSET };
};

// From the pressed part's own rect: a second layout read would trip sync-layout-reads.
const frameOf = (rect: DOMRect, dock: DashboardPreviewDock, latticeWidth: number) => {
  const scale = scaleOf(rect, dock);
  const px = Math.max(SMALLEST_SCALE, scale.px);
  const inset = scale.inset;
  const width = latticeWidth * px;
  const left: Record<DockEdge, number> = {
    bottom: rect.left + rect.width / 2 - width / 2,
    left: rect.left - inset * px,
    right: rect.right + inset * px - width,
  };
  return { left: left[dock.edge], width };
};

const zoneAt = (x: number, frame: { left: number; width: number }): DockEdge => {
  const at = (x - frame.left) / frame.width;
  return at < 1 / 3 ? "left" : at > 2 / 3 ? "right" : "bottom";
};

interface Gesture {
  dock: () => DashboardPreviewDock;
  latticeWidth: () => number;
  edge: () => ((edge: DockEdge) => void) | undefined;
  style: () => (() => void) | undefined;
}

function createDockGesture(gesture: Gesture) {
  const [offset, setOffset] = createSignal<{ x: number; y: number }>();
  let origin = { x: 0, y: 0 };
  let last = origin;
  let frame = { left: 0, width: 0 };
  let moved = false;
  let cancelled = false;

  const drag = createDrag({
    disabled: () => !gesture.edge() && !gesture.style(),
    start: (e, rect) => {
      origin = { x: e.clientX, y: e.clientY };
      last = origin;
      frame = frameOf(rect, gesture.dock(), gesture.latticeWidth());
      moved = false;
      cancelled = false;
    },
    move: (e) => {
      last = { x: e.clientX, y: e.clientY };
      const by = { x: last.x - origin.x, y: last.y - origin.y };
      moved ||= Math.hypot(by.x, by.y) > TAP_SLOP;
      if (moved && gesture.edge()) setOffset(by);
    },
    end: () => {
      setOffset(undefined);
      if (cancelled) return;
      if (moved) gesture.edge()?.(zoneAt(last.x, frame));
      else gesture.style()?.();
    },
  });

  const onPointerCancel = (e: Parameters<typeof drag.onPointerCancel>[0]) => {
    cancelled = true;
    drag.onPointerCancel(e);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const edge = KEY_EDGE[e.key];
    const toEdge = gesture.edge();
    const toStyle = gesture.style();
    if (edge && toEdge) {
      e.preventDefault();
      toEdge(edge);
    } else if (PRESS_KEYS.includes(e.key) && toStyle) {
      e.preventDefault();
      if (!e.repeat) toStyle();
    }
  };

  return { offset, handlers: { ...drag, onPointerCancel, onKeyDown } };
}

const INTERACTIVE_LOOK =
  "focus-visible:ring-ring/50 cursor-grab touch-none outline-none select-none focus-visible:ring-[3px]";

const accessOf = (interactive: boolean, label: string | undefined) =>
  interactive
    ? {
        role: "button" as const,
        tabindex: "0",
        label,
        claim: KEY_CLAIM,
        look: INTERACTIVE_LOOK,
      }
    : {
        role: undefined,
        tabindex: undefined,
        label: undefined,
        claim: undefined,
        look: "pointer-events-none",
      };

const positionerStyle = (
  dock: DashboardPreviewDock,
  unit: string,
  offset: { x: number; y: number } | undefined,
): JSX.CSSProperties => {
  const inset = dock.style === "fixed" ? undefined : u(INSET);
  return {
    "--dp-unit": unit,
    [dock.edge]: inset,
    "border-radius": dock.style === "fixed" ? undefined : u(28),
    transform: offset ? `translate(${offset.x}px, ${offset.y}px)` : undefined,
  };
};

function DockPill(props: { dock: DashboardPreviewDock; still?: boolean }) {
  return (
    <div
      data-slot="dashboard-preview-dock-pill"
      class={cn(
        SECTION_ROW_SURFACE,
        "[--_ink-corner:8px]",
        "flex flex-1 items-center justify-center [--glass-lift:0.55]",
        props.dock.edge !== "bottom" && "flex-col",
        props.dock.style === "hidden" && cn(OFF_EDGE[props.dock.edge], "opacity-0"),
        !props.still &&
          "transition-[translate,opacity] duration-(--duration-morph) ease-(--ease-morph)",
      )}
      style={{
        gap: u(PAD),
        padding: u(PAD),
        "border-radius": props.dock.style === "fixed" ? "0" : u(28),
      }}
    >
      <For each={SQUARES}>
        {(i) => (
          <span
            class={i === 0 ? "bg-primary" : "bg-foreground/35"}
            style={{ width: u(SQUARE), height: u(SQUARE), "border-radius": u(14) }}
          />
        )}
      </For>
    </div>
  );
}

function DockHandle(props: {
  edge: DockEdge;
  unit: string;
  offset: { x: number; y: number } | undefined;
  label?: string;
  handlers: ReturnType<typeof createDockGesture>["handlers"];
}) {
  const bottom = () => props.edge === "bottom";
  return (
    <div
      data-slot="dashboard-preview-dock-handle"
      role="button"
      tabindex="0"
      aria-label={props.label}
      data-claim={KEY_CLAIM}
      class={cn(
        "bg-foreground/55 absolute box-border rounded-full bg-clip-content",
        HANDLE[props.edge],
        INTERACTIVE_LOOK,
      )}
      style={{
        "--dp-unit": props.unit,
        width: bottom() ? HANDLE_ALONG : HANDLE_ACROSS,
        height: bottom() ? HANDLE_ACROSS : HANDLE_ALONG,
        padding: bottom() ? `${THIN_PAD} ${HANDLE_PAD}px` : `${HANDLE_PAD}px ${THIN_PAD}`,
        transform: props.offset ? `translate(${props.offset.x}px, ${props.offset.y}px)` : undefined,
      }}
      onPointerDown={props.handlers.onPointerDown}
      onPointerMove={props.handlers.onPointerMove}
      onPointerUp={props.handlers.onPointerUp}
      onPointerCancel={props.handlers.onPointerCancel}
      onKeyDown={props.handlers.onKeyDown}
    />
  );
}

function DropZones(props: { live: boolean; still?: boolean }) {
  return (
    <div
      data-slot="dashboard-preview-dock-zones"
      aria-hidden="true"
      class="pointer-events-none absolute inset-0"
    >
      <For each={EDGES}>
        {(edge) => (
          <span
            data-zone={edge}
            class={cn(
              "bg-primary/45 absolute rounded-full",
              ZONE[edge],
              props.live ? "opacity-100" : "opacity-0",
              !props.still && "transition-opacity duration-(--duration-expand)",
            )}
          />
        )}
      </For>
    </div>
  );
}

export function PreviewDock(props: {
  dock: DashboardPreviewDock;
  /** `--dp-unit` for the dock, against the whole preview's width. */
  unit: string;
  /** The whole preview's width in lattice px. */
  latticeWidth: number;
  still?: boolean;
  label?: string;
  onEdge?: (edge: DockEdge) => void;
  onStyle?: () => void;
}) {
  const interactive = () => Boolean(props.onEdge || props.onStyle);
  const hidden = () => props.dock.style === "hidden";
  const pressable = () => interactive() && !hidden();
  const access = createMemo(() => accessOf(pressable(), props.label));
  const gesture = createDockGesture({
    dock: () => props.dock,
    latticeWidth: () => props.latticeWidth,
    edge: () => props.onEdge,
    style: () => props.onStyle,
  });
  const handlers = gesture.handlers;
  const offset = gesture.offset;

  return [
    <div
      data-slot="dashboard-preview-dock"
      data-edge={props.dock.edge}
      data-dock={props.dock.style}
      role={access().role}
      tabindex={access().tabindex}
      aria-label={access().label}
      aria-hidden={pressable() ? undefined : "true"}
      data-claim={access().claim}
      class={cn(
        "absolute flex",
        PLACE[props.dock.style][props.dock.edge],
        access().look,
        offset() && "cursor-grabbing",
      )}
      style={positionerStyle(props.dock, props.unit, offset())}
      onPointerDown={handlers.onPointerDown}
      onPointerMove={handlers.onPointerMove}
      onPointerUp={handlers.onPointerUp}
      onPointerCancel={handlers.onPointerCancel}
      onKeyDown={handlers.onKeyDown}
    >
      <DockPill dock={props.dock} still={props.still} />
    </div>,
    <Show when={hidden() && interactive()}>
      <DockHandle
        edge={props.dock.edge}
        unit={props.unit}
        offset={offset()}
        label={props.label}
        handlers={handlers}
      />
    </Show>,
    <Show when={props.onEdge}>
      <DropZones live={offset() !== undefined} still={props.still} />
    </Show>,
  ];
}
