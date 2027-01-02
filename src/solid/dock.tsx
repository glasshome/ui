import {
  children,
  type Component,
  createEffect,
  createMemo,
  createSignal,
  For,
  Show,
  omit,
  untrack,
} from "solid-js";
import { type ComponentProps, type JSX } from "@solidjs/web";
import { ariaBool } from "../lib/aria.js";
import { CARD_SURFACE_OPAQUE } from "../lib/card-classes.js";
import { DOCK_SLOT_RADIUS, DOCK_SLOT_SHAPE } from "../lib/dock-slot-classes.js";
import { DOCK_EDIT_MOTION, HOLD_MOTION, PRESS_DIP } from "../lib/motion-classes.js";
import { OVERLAY_SURFACE_GLASS } from "../lib/overlay-classes.js";
import { cn } from "../lib/utils.js";
import { DockCompanion } from "./dock-companion.js";
import { createDockReorder, DockMoveGrip } from "./dock-edit.js";
import { DockIconButton } from "./dock-item.js";
import { createDockMeasure } from "./dock-measure.js";
import { DockPages } from "./dock-pages.js";
import { type DockPlacement, onceLaidOut, pageOf, pageOffset } from "./dock-paging.js";
import { Icon } from "./icon.js";
import { useUiText } from "./locale.js";
import { SelectionScope } from "./selection.js";

interface DockItem {
  id: string;
  icon: Component<{ class?: string }> | JSX.Element;
  label: string;
  onClick?: () => void;
  isActive?: boolean;
  /** Optional count badge on the item (e.g. pending updates). */
  badge?: number;
  /** Something dragged is held over this item and will land here on release. */
  isDropTarget?: boolean;
  /** Shows the remove badge while editing; false for an item that cannot leave (default true). */
  removable?: boolean;
}

interface DockOpenItem {
  id: string;
  label: string;
  /** Left out where there is no room for a word; the pencil stays. */
  name?: string;
  /** Whether what the press opens is open now. */
  pressed?: boolean;
  onEdit: () => void;
}

interface DockProps extends Omit<ComponentProps<"div">, "style"> {
  style?: JSX.CSSProperties;
  items: DockItem[];
  dockMode?: "floating" | "docked";
  /** Content scrolls under the dock: an opaque fill and no backdrop blur. */
  steady?: boolean;
  /** The viewport edge the dock sits on; a side edge pages its strip vertically. */
  placement?: DockPlacement;
  /** Items that just landed: each glows once, and the dock turns to the first one's page. */
  arrivedIds?: string[];
  /** Where a hold started, relative to the surface; `fired` once it has triggered. */
  hold?: { x: number; y: number; fired: boolean } | null;
  /** A rim light that orbits for as long as a mode is on. */
  glow?: boolean;
  /** Where a drag from outside the dock is pointing, in client coordinates. */
  dragPoint?: { x: number; y: number } | null;
  /** Edit mode: items drag to reorder and an add slot ends the strip, drawn as `editLook` says. */
  editing?: boolean;
  /** `badges`: items sway and carry a remove badge, the add slot is dashed. `plain`: items stand still, the add slot is one more item. */
  editLook?: "badges" | "plain";
  /** While editing, the item of the dashboard on screen: `label` is its whole accessible name, `name` the word drawn beside its icon, and a press runs `onEdit`. */
  open?: DockOpenItem;
  onRemove?: (id: string) => void;
  onAdd?: () => void;
  /** The full id order after a drag or an Alt+arrow move. */
  onReorder?: (ids: string[]) => void;
  /** While editing, a grip at the dock's start carries the whole dock to a screen edge; fires once on release over one. */
  onMovePlacement?: (placement: DockPlacement) => void;
  /** Sits inside the glass before the strip, never pages away; the strip's room shrinks by it. */
  lead?: JSX.Element;
  /** A second glass unit that grows out of the dock while `companionOpen`: above a bottom dock, under a side dock, which pages to make room. */
  companion?: JSX.Element;
  companionOpen?: boolean;
  /** A bottom dock with 60 rem or more of its own room stands in one row with its companion. */
  companionBeside?: boolean;
}

const DOCK_PAGE_MS = 300;

const partSize = () =>
  createSignal<ResizeObserverSize | undefined>(undefined, { ownedWrite: true });

const Dock: Component<DockProps> = (props) => {
  const text = useUiText();
  const rest = omit(
    props,
    "items",
    "class",
    "dockMode",
    "steady",
    "hold",
    "glow",
    "dragPoint",
    "placement",
    "arrivedIds",
    "editing",
    "editLook",
    "open",
    "onRemove",
    "onAdd",
    "onReorder",
    "onMovePlacement",
    "lead",
    "companion",
    "companionOpen",
    "companionBeside",
    "style",
  );
  const placement = () => props.placement ?? "bottom";
  const vertical = () => placement() !== "bottom";
  const surface = () => [
    props.steady ? CARD_SURFACE_OPAQUE : OVERLAY_SURFACE_GLASS,
    "[--glass-lift:0.55]",
  ];
  const badges = () => props.editLook !== "plain";
  const gripShown = () => Boolean(props.editing && props.onMovePlacement);
  // The drain plays where the fill grew, so the point outlives the hold.
  let surfaceRef: HTMLDivElement | undefined;
  let dotsRef: HTMLDivElement | undefined;
  const measure = createDockMeasure(vertical);
  const { along, pages, viewportSpan } = measure;
  const [leadSize, setLeadSize] = partSize();
  const [openSize, setOpenSize] = partSize();
  const [companionSize, setCompanionSize] = partSize();
  const beside = () => !vertical() && props.companionBeside === true;
  const lead = children(() => props.lead);
  const companion = children(() => props.companion);
  const companionLength = () => {
    const length = props.companionOpen ? along(companionSize()) : 0;
    if (vertical()) return `${length}px`;
    return beside() ? `clamp(0px, (100cqw - 60rem + 1px) * 1000, ${length}px)` : "0px";
  };
  const holdPoint = createMemo<{ x: number; y: number; r: number }>((drained) => {
    const h = props.hold;
    if (!h) return drained ?? { x: 0, y: 0, r: 0 };
    const w = measure.surfaceSize()?.inlineSize ?? 0;
    const ht = measure.surfaceSize()?.blockSize ?? 0;
    // Reaches the farthest corner exactly at full scale, so the fill ends as the hold does.
    return {
      x: h.x,
      y: h.y,
      r: Math.hypot(Math.max(h.x, w - h.x), Math.max(h.y, ht - h.y)),
    };
  });
  const dockMode = () => props.dockMode ?? "floating";
  let containerRef!: HTMLDivElement;
  const needsScroll = () => pages() > 1;
  const [page, setPage] = createSignal(0);
  const slots = () => props.items.length + (props.editing && props.onAdd ? 1 : 0);

  // A memo: the items list is rebuilt on every hover change, and only a new active item may scroll the strip.
  const activeIndex = createMemo(() => {
    const i = props.items.findIndex((it) => it.isActive);
    return i < 0 ? null : i;
  });
  // A drag borrows the pill: it slides to where the drop would land and back when the drag leaves.
  const pillIndex = createMemo(() => {
    const i = props.items.findIndex((it) => it.isDropTarget);
    return i < 0 ? activeIndex() : i;
  });
  const arrivedSet = createMemo(() => new Set(props.arrivedIds ?? []));
  const reorder = createDockReorder({
    bar: () => containerRef,
    vertical,
    ids: () => props.items.map((it) => it.id),
    enabled: () => Boolean(props.editing && props.onReorder),
    onReorder: (ids) => props.onReorder?.(ids),
  });
  const openItem = (id: string) =>
    props.editing && props.open?.id === id ? props.open : undefined;
  const pressedState = (id: string) => {
    const pressed = openItem(id)?.pressed;
    return pressed === undefined ? undefined : ariaBool(pressed);
  };
  const cellStyle = (id: string): JSX.CSSProperties => {
    const slots = reorder.preview();
    const style: JSX.CSSProperties = {};
    if (slots) style.order = Math.max(0, slots.indexOf(id));
    if (reorder.dragId() === id)
      style.translate = vertical() ? `0 ${reorder.lift()}px` : `${reorder.lift()}px 0`;
    return style;
  };
  const onItemKeyDown = (e: KeyboardEvent, id: string) => {
    if (!props.editing || !e.altKey) return;
    const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
    if (step !== -1 && step !== 1) return;
    e.preventDefault();
    reorder.nudge(id, step);
  };

  const scrollSize = (el: HTMLElement) => (vertical() ? el.scrollHeight : el.scrollWidth);
  const scrollPos = (el: HTMLElement) => (vertical() ? el.scrollTop : el.scrollLeft);
  const edgeStart = (rect: DOMRect) => (vertical() ? rect.top : rect.left);

  const goToPage = (next: number) => {
    if (!containerRef) return;
    const to = pageOffset(next, viewportSpan(), scrollSize(containerRef));
    // The strip's scroll-smooth class carries the motion.
    if (vertical()) containerRef.scrollTop = to;
    else containerRef.scrollLeft = to;
  };

  const turnToItem = (index: number): (() => void) | undefined => {
    const strip = containerRef;
    if (!strip || !needsScroll() || viewportSpan() <= 0) return;
    const item = strip.querySelectorAll('[data-slot="dock-item"]')[index];
    if (!item) return;
    return onceLaidOut(item, () => {
      // The strip only: scrollIntoView would also scroll the page and any frame embedding it.
      const at = (el: Element) => edgeStart(el.getBoundingClientRect());
      goToPage(Math.floor((at(item) - at(strip) + scrollPos(strip)) / viewportSpan()));
    });
  };

  // A drag cannot click a page dot, so resting on the dot row turns to the page under it.
  createEffect(
    () => ({
      point: props.dragPoint ?? reorder.point(),
      count: pages(),
      at: page(),
      place: placement(),
    }),
    ({ point, count, at, place }) => {
      if (!point || count < 2 || !surfaceRef || !containerRef) return;
      const strip = containerRef.getBoundingClientRect();
      const surface = surfaceRef.getBoundingClientRect();
      const inSurfaceAlong = vertical()
        ? point.y >= surface.top && point.y <= surface.bottom
        : point.x >= surface.left && point.x <= surface.right;
      const dots = dotsRef?.getBoundingClientRect();
      const pastStrip =
        place === "left"
          ? point.x >= surface.left && point.x <= (dots?.right ?? strip.left)
          : place === "right"
            ? point.x <= surface.right && point.x >= (dots?.left ?? strip.right)
            : point.y > strip.bottom && point.y <= surface.bottom;
      if (!pastStrip || !inSurfaceAlong) return;
      const ratio = vertical()
        ? (point.y - surface.top) / surface.height
        : (point.x - surface.left) / surface.width;
      const target = Math.min(count - 1, Math.floor(ratio * count));
      if (target === at) return;
      const timer = setTimeout(() => goToPage(target), DOCK_PAGE_MS);
      return () => clearTimeout(timer);
    },
  );

  // The active dashboard may sit on another page after a switch elsewhere.
  createEffect(
    () => ({ i: activeIndex(), paged: needsScroll(), span: viewportSpan(), axis: vertical() }),
    ({ i }) => {
      if (i !== null) return untrack(() => turnToItem(i));
    },
  );

  // A newcomer may land on a page nobody is looking at; turn there once.
  const firstArrived = createMemo(() => {
    const arrived = arrivedSet();
    return arrived.size === 0 ? -1 : props.items.findIndex((it) => arrived.has(it.id));
  });
  createEffect(
    firstArrived,
    (first) => {
      if (first >= 0) requestAnimationFrame(() => turnToItem(first));
    },
    { defer: true },
  );

  return (
    <div
      data-slot="dock"
      data-placement={placement()}
      data-grip={gripShown() ? "" : undefined}
      class={cn(
        "flex max-w-full items-center justify-center",
        // A side dock writes vertically (globals.css), so its row runs down the edge. Its room
        // is its length along the edge, so a bottom dock in a row takes the row's width.
        vertical() ? "h-full max-h-full" : "grow",
        // Wraps upwards, so the companion is over the dock until a row holds both.
        !vertical() && (beside() ? "flex-wrap-reverse content-center" : "flex-col-reverse"),
        dockMode() === "floating" ? "p-1 sm:p-2" : "",
        props.class,
      )}
      style={{
        "--dock-slots": slots(),
        "--dock-lead": `${along(leadSize())}px`,
        "--dock-companion": companionLength(),
        "--dock-open": `${openSize()?.inlineSize ?? 0}px`,
        ...props.style,
      }}
      {...rest}
    >
      <div
        ref={(el) => {
          surfaceRef = el;
          measure.surfaceRef(el);
        }}
        data-slot="dock-surface"
        class={cn(
          // isolate: the layers behind the icons stay inside the dock even with blur off.
          "pointer-events-auto relative isolate flex max-w-full items-center justify-center",
          vertical() && "max-h-full min-h-0 flex-col",
          // A flush side dock runs the whole edge, less what the companion takes.
          vertical() && dockMode() === "docked" && "flex-1",
          surface(),
          dockMode() === "floating"
            ? "rounded-xl"
            : { bottom: "rounded-t-xl", left: "rounded-r-xl", right: "rounded-l-xl" }[placement()],
        )}
      >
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
              left: `${holdPoint().x}px`,
              top: `${holdPoint().y}px`,
              width: `${holdPoint().r * 2}px`,
              height: `${holdPoint().r * 2}px`,
            }}
          />
        </div>
        <Show when={props.glow}>
          <div
            data-slot="dock-glow"
            aria-hidden="true"
            class="glass-edge-orbit fade-in-0 animate-in duration-(--duration-state)"
          >
            <div />
          </div>
        </Show>
        <Show when={lead()}>
          <div
            ref={measure.partRef(setLeadSize)}
            data-slot="dock-lead"
            class={cn(
              "flex shrink-0 items-center gap-0.5 sm:gap-1",
              vertical() ? "flex-col pb-1 sm:pb-2" : "pr-1 sm:pr-2",
            )}
          >
            {lead()}
            <span
              aria-hidden="true"
              class={cn("bg-foreground/15 rounded-full", vertical() ? "h-px w-6" : "h-6 w-px")}
            />
          </div>
        </Show>
        <div
          ref={(el) => {
            containerRef = el;
            measure.stripRef(el);
          }}
          data-slot="dock-bar"
          data-paged={needsScroll() ? "" : undefined}
          data-reordering={reorder.dragId() ? "" : undefined}
          onScroll={() => {
            if (containerRef) setPage(pageOf(scrollPos(containerRef), viewportSpan()));
          }}
          class={cn(
            // A carried item moves its snap point, and the strip would chase it.
            "flex items-center gap-0.5 data-[reordering]:snap-none sm:gap-1",
            vertical() && "flex-col",
            needsScroll()
              ? vertical()
                ? "scrollbar-hide snap-y snap-mandatory overflow-y-auto overscroll-y-contain scroll-smooth"
                : "scrollbar-hide snap-x snap-mandatory overflow-x-auto overscroll-x-contain scroll-smooth"
              : "overflow-visible",
          )}
        >
          <SelectionScope
            marker="lit"
            look="ink"
            radius={DOCK_SLOT_RADIUS}
            class={cn("flex items-center gap-0.5 sm:gap-1", vertical() && "flex-col")}
          >
            <For keyed={false} each={props.items}>
              {(item, i) => (
                <div
                  data-slot="dock-cell"
                  data-editing={props.editing && badges() ? "" : undefined}
                  data-dragging={reorder.dragId() === item().id ? "" : undefined}
                  class={cn(
                    "relative",
                    DOCK_EDIT_MOTION,
                    props.editing && "touch-none select-none",
                  )}
                  style={cellStyle(item().id)}
                  onPointerDown={(e) => reorder.begin(item().id, e)}
                  onMouseDown={reorder.onMouseDown}
                  ref={(el) => el.addEventListener("click", reorder.onClickCapture, true)}
                >
                  <DockIconButton
                    class={needsScroll() ? "snap-start" : undefined}
                    icon={item().icon}
                    label={openItem(item().id)?.label ?? item().label}
                    open={openItem(item().id)}
                    openRef={() => measure.partRef(setOpenSize)}
                    onClick={openItem(item().id)?.onEdit ?? item().onClick}
                    onKeyDown={(e: KeyboardEvent) => onItemKeyDown(e, item().id)}
                    isActive={item().isActive}
                    lit={i === pillIndex()}
                    badge={item().badge}
                    arrived={arrivedSet().has(item().id)}
                    data-drop-target={item().isDropTarget ? "" : undefined}
                    data-dock-id={item().id}
                    aria-pressed={pressedState(item().id)}
                    data-claim={props.editing && props.onReorder ? "prevent:mousedown" : undefined}
                  />
                  <Show
                    when={props.editing && badges() && props.onRemove && item().removable !== false}
                  >
                    <button
                      type="button"
                      data-slot="dock-item-remove"
                      aria-label={text("ui.dock.remove", { name: item().label })}
                      onClick={() => props.onRemove?.(item().id)}
                      class={cn(
                        "bg-card border-foreground/25 text-destructive absolute top-0 left-0 z-10 flex size-5 items-center justify-center rounded-full border shadow-sm",
                        "before:absolute before:-top-2 before:right-0 before:bottom-0 before:-left-2",
                      )}
                    >
                      <Icon icon="lucide:minus" width={12} height={12} />
                    </button>
                  </Show>
                </div>
              )}
            </For>
            <Show when={props.editing && props.onAdd}>
              <button
                type="button"
                data-slot="dock-add"
                aria-label={text("ui.dock.add")}
                onClick={() => props.onAdd?.()}
                style={{ order: props.items.length }}
                class={cn(
                  "shrink-0 transition-colors duration-(--duration-state)",
                  badges()
                    ? "text-muted-foreground border-foreground/30 hover:text-foreground hover:border-foreground/60 border-2 border-dashed"
                    : "text-foreground hover:bg-foreground/10",
                  DOCK_SLOT_SHAPE,
                  PRESS_DIP,
                  needsScroll() && "snap-start",
                )}
              >
                <Icon icon="lucide:plus" width={20} height={20} />
              </button>
            </Show>
          </SelectionScope>
        </div>
        <Show when={gripShown()}>
          <DockMoveGrip placement={placement()} onMove={(next) => props.onMovePlacement?.(next)} />
        </Show>
        <DockPages
          ref={(el) => (dotsRef = el)}
          placement={placement()}
          slots={slots()}
          pages={pages()}
          page={page()}
          dotRef={measure.dotRef}
          onTurn={goToPage}
        />
      </div>
      <Show when={companion()}>
        <DockCompanion
          open={Boolean(props.companionOpen)}
          placement={placement()}
          beside={beside()}
          surface={surface()}
          measureRef={measure.partRef(setCompanionSize)}
        >
          {companion()}
        </DockCompanion>
      </Show>
    </div>
  );
};

export type { DockItem, DockOpenItem, DockPlacement, DockProps };
export { Dock };
