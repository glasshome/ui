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

/** Lattice px the board gives up on the dock's side, so no box sits under it. */
export const dockBand = (dock: DashboardPreviewDock): number =>
  dock.style === "hidden" ? 0 : THICK + INSET * (dock.style === "floating" ? 2 : 1);

const u = (n: number) => `calc(var(--dp-unit) * ${n})`;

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

/** The preview's left and width in px, from the dock's own box and where it sits on its edge. */
const frameOf = (rect: DOMRect, dock: DashboardPreviewDock, latticeWidth: number) => {
  const px = (dock.edge === "bottom" ? rect.height : rect.width) / THICK;
  const width = latticeWidth * px;
  const inset = dock.style === "fixed" ? 0 : INSET * px;
  const left: Record<DockEdge, number> = {
    bottom: rect.left + rect.width / 2 - width / 2,
    left: rect.left - inset,
    right: rect.right + inset - width,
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

/** A tap reshapes the dock; a drag past the slop drops it on the third it ends over. */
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
      if (moved) setOffset(by);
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

function DockHandle(props: { edge: DockEdge }) {
  const along = () => (props.edge === "bottom" ? { w: 120, h: 8 } : { w: 8, h: 120 });
  return (
    <span
      data-slot="dashboard-preview-dock-handle"
      class={cn("bg-foreground/55 absolute rounded-full", HANDLE[props.edge])}
      style={{ width: u(along().w), height: u(along().h) }}
    />
  );
}

/** The live copy's dock: a glass pill on its edge; with a handler, a tap or drag reshapes it. */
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
  const access = createMemo(() => accessOf(interactive(), props.label));
  const gesture = createDockGesture({
    dock: () => props.dock,
    latticeWidth: () => props.latticeWidth,
    edge: () => props.onEdge,
    style: () => props.onStyle,
  });
  const handlers = gesture.handlers;
  const offset = gesture.offset;

  return (
    <div
      data-slot="dashboard-preview-dock"
      data-edge={props.dock.edge}
      data-dock={props.dock.style}
      role={access().role}
      tabindex={access().tabindex}
      aria-label={access().label}
      aria-hidden={interactive() ? undefined : "true"}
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
      <Show when={props.dock.style === "hidden" && interactive()}>
        <DockHandle edge={props.dock.edge} />
      </Show>
    </div>
  );
}
