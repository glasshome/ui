import { type Component, createSignal, onSettled, Show } from "solid-js";
import { keepKeys } from "../lib/behavior/claims.js";
import {
  alongTrack,
  createDrag,
  createRange,
  DRAG_CLAIM,
  RANGE_CLAIM,
} from "../lib/behavior/range.js";
import { focusWithoutTracking } from "../lib/behavior/focus-scope.js";
import { cn } from "../lib/utils.js";
import { readingDirection } from "../lib/format.js";
import { SectionIcon } from "./section-card.js";
import { Spinner } from "./spinner.js";

interface LimitMeterProps {
  label: string;
  icon?: string;
  used: number;
  limit: number;
  max: number;
  /** The word at the bar's end, such as Max: the full length is the most the limit can be. */
  maxLabel: string;
  step: number;
  format: (n: number) => string;
  /** Called once when an edit ends: pointer release or key release. */
  onLimit: (n: number) => void;
  /** The write for the last edit is running: the handle shows it and takes no new edit until it ends. */
  busy?: boolean;
  class?: string;
}

/** Half the grip: at both ends of the scale it stays inside the bar. */
const INSET = "var(--spacing) * 4.5";
const TOWARDS_END = readingDirection === "rtl" ? -1 : 1;
const ESCAPE_CLAIM = keepKeys(["Escape"]);
const GLIDE = "transition-[translate] duration-(--duration-morph) ease-(--ease-morph)";
/** An arrow to each side: the handle slides along the bar. */
const GRIP_ARROWS =
  "bg-[conic-gradient(from_45deg_at_left,var(--background)_90deg,transparent_0),conic-gradient(from_225deg_at_right,var(--background)_90deg,transparent_0)] bg-[length:5px_10px] bg-[position:22%_50%,78%_50%] bg-no-repeat";
/** How far a finger travels before it is a drag or a scroll. */
const SLOP_PX = 6;
const byFinger = (e: PointerEvent) => e.pointerType === "touch";
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));
/** A layer as wide as the bar, drawn up to `fraction` of the scale. */
const filledTo = (fraction: number) =>
  `calc(${TOWARDS_END} * (${INSET} - 100% + ${fraction} * (100% - ${INSET} * 2))) 0`;

/** How much of a cap is used, and the limit a person drags on the same bar. */
const LimitMeter: Component<LimitMeterProps> = (props) => {
  const [draft, setDraft] = createSignal<number>();
  const [dragging, setDragging] = createSignal(false);
  const [ringed, setRinged] = createSignal(false);
  let cancelled = false;
  let pressing = false;
  let grab = 0;
  let handle: HTMLDivElement | undefined;
  let handleWidth = 0;
  let scale = 0;
  let editing = false;
  let pressed: { x: number; y: number } | undefined;

  onSettled(() => {
    if (!handle) return;
    const observer = new ResizeObserver((entries) => {
      handleWidth = entries.at(-1)?.contentRect.width ?? handleWidth;
    });
    observer.observe(handle);
    return () => observer.disconnect();
  });

  const limit = () => clamp(draft() ?? props.limit, props.step, props.max);
  const share = (n: number) => (props.max > 0 ? clamp(n / props.max, 0, 1) : 0);
  const over = () => props.used > limit();

  const commit = () => {
    const next = draft();
    setDraft(undefined);
    if (next !== undefined && next !== clamp(props.limit, props.step, props.max))
      props.onLimit(next);
  };

  const range = createRange({
    values: () => [limit()],
    defaultValues: () => [limit()],
    min: () => props.step,
    max: () => props.max,
    step: () => props.step,
    disabled: () => props.busy === true,
    onChange: (values) => setDraft(values[0]),
    onChangeEnd: commit,
  });

  const fractionAt = (e: PointerEvent, rect: DOMRect) =>
    (alongTrack(e, rect) * rect.width - (rect.width - scale) / 2) / scale;
  const valueAt = (fraction: number) => fraction * props.max;

  const onHandle = (e: PointerEvent) => handle?.contains(e.target as Node) ?? false;

  const beginEdit = (e: PointerEvent, rect: DOMRect, held: boolean) => {
    editing = true;
    setDragging(true);
    setRinged(false);
    grab = held ? fractionAt(e, rect) - share(limit()) : 0;
    focusWithoutTracking(handle);
  };

  const drag = createDrag({
    disabled: () => props.busy === true,
    start: (e, rect) => {
      cancelled = false;
      scale = rect.width - handleWidth;
      if (byFinger(e)) {
        pressed = { x: e.clientX, y: e.clientY };
        return;
      }
      beginEdit(e, rect, onHandle(e));
      if (!onHandle(e)) range.setThumb(0, valueAt(fractionAt(e, rect)));
    },
    move: (e, rect) => {
      if (pressed) {
        const across = Math.abs(e.clientX - pressed.x);
        const along = Math.abs(e.clientY - pressed.y);
        if (Math.max(across, along) < SLOP_PX) return;
        pressed = undefined;
        if (across > along) beginEdit(e, rect, true);
        return;
      }
      if (editing && !cancelled) range.setThumb(0, valueAt(fractionAt(e, rect) - grab));
    },
    end: (taken) => {
      const edited = editing && !cancelled && !taken;
      setDragging(false);
      pressing = false;
      cancelled = false;
      editing = false;
      pressed = undefined;
      if (edited) commit();
      else if (taken) setDraft(undefined);
    },
  });

  const keyDown = (e: KeyboardEvent) => {
    if (props.busy) return;
    setRinged(true);
    if (e.key === "Escape" && draft() !== undefined) {
      e.preventDefault();
      e.stopPropagation();
      setDraft(undefined);
      cancelled = dragging();
      return;
    }
    range.keyDown(e, 0);
  };

  return (
    <div
      data-slot="limit-meter"
      data-state={over() ? "over" : "under"}
      data-max={props.maxLabel}
      class={cn(
        "after:text-muted-foreground flex flex-wrap items-center gap-y-1.5 after:ms-2.5 after:-mb-2.5 after:text-xs after:leading-tight after:content-[attr(data-max)]",
        props.class,
      )}
    >
      <Show when={props.icon}>
        {(icon) => <SectionIcon icon={icon()} size="sm" class="me-3" />}
      </Show>
      <span
        data-slot="limit-meter-label"
        class="min-w-0 flex-1 truncate text-sm leading-tight font-semibold"
      >
        {props.label}
      </span>
      <span
        data-slot="limit-meter-value"
        class="text-muted-foreground ms-3 text-xs whitespace-nowrap tabular-nums"
      >
        <span
          data-slot="limit-meter-used"
          class={cn("text-sm font-semibold", over() ? "text-destructive" : "text-foreground")}
        >
          {props.format(props.used)}
        </span>
        {" / "}
        {props.format(limit())}
      </span>
      <div
        data-slot="limit-meter-track"
        class={cn(
          "[container-type:inline-size] relative -mx-2.5 -mb-2.5 h-11 min-w-0 flex-[1_1_calc(100%-var(--spacing)*14)] touch-pan-y px-2.5 select-none",
          !props.busy && "cursor-pointer",
        )}
        data-claim={DRAG_CLAIM}
        onPointerDown={(e) => {
          if (byFinger(e) && !onHandle(e)) return;
          pressing = e.button === 0;
          drag.onPointerDown(e);
        }}
        onPointerMove={drag.onPointerMove}
        onPointerUp={drag.onPointerUp}
        onPointerCancel={drag.onPointerCancel}
      >
        <span
          data-slot="limit-meter-bar"
          class="bg-foreground/15 absolute inset-x-2.5 top-4 h-3 overflow-hidden rounded-full"
        >
          <span
            data-slot="limit-meter-fill"
            class={cn(
              "absolute inset-0 rounded-full",
              GLIDE,
              over() ? "bg-destructive" : "bg-foreground/70",
            )}
            style={{ translate: props.used > 0 ? filledTo(share(props.used)) : "-100% 0" }}
          />
        </span>
        <div
          ref={handle}
          role="slider"
          data-slot="limit-meter-limit"
          tabindex="0"
          aria-label={props.label}
          aria-orientation="horizontal"
          aria-valuemin={props.step}
          aria-valuemax={props.max}
          aria-valuenow={limit()}
          aria-valuetext={props.format(limit())}
          aria-busy={props.busy ? "true" : undefined}
          data-claim={draft() === undefined ? RANGE_CLAIM : `${RANGE_CLAIM} ${ESCAPE_CLAIM}`}
          class={cn(
            "absolute start-0 top-0 grid h-11 w-14 place-items-center outline-none",
            !dragging() && GLIDE,
          )}
          style={{
            translate: `calc(${TOWARDS_END * share(limit())} * (100cqw - ${INSET} * 2)) 0`,
          }}
          onKeyDown={keyDown}
          onFocus={() => {
            setRinged(!pressing);
            pressing = false;
          }}
          onKeyUp={commit}
          onBlur={() => {
            setRinged(false);
            range.blur();
          }}
        >
          <span
            data-slot="limit-meter-grip"
            data-ring={ringed() ? "" : undefined}
            class={cn(
              "bg-foreground grid h-6 w-9 place-items-center rounded-full shadow-md",
              !props.busy && GRIP_ARROWS,
              ringed() ? "ring-ring/50 ring-[3px]" : "ring-background ring-2",
            )}
          >
            <Show when={props.busy}>
              <Spinner class="text-background size-4 in-[.reduce-motion]:animate-none motion-reduce:animate-none" />
            </Show>
          </span>
        </div>
      </div>
    </div>
  );
};

export { LimitMeter };
export type { LimitMeterProps };
