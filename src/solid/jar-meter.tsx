import { type Component, createSignal, Show } from "solid-js";
import { keepKeys } from "../lib/behavior/claims.js";
import { createDrag, createRange, DRAG_CLAIM, RANGE_CLAIM } from "../lib/behavior/range.js";
import { focusWithoutTracking } from "../lib/behavior/focus-scope.js";
import { cn } from "../lib/utils.js";
import { Icon } from "./icon.js";
import { Spinner } from "./spinner.js";

interface JarMeterProps {
  label: string;
  icon?: string;
  used: number;
  limit: number;
  max: number;
  step: number;
  format: (n: number) => string;
  /** Called once when an edit ends: pointer release or key release. */
  onLimit: (n: number) => void;
  /** The write for the last edit is running: the line shows it and takes no new edit until it ends. */
  busy?: boolean;
  class?: string;
}

const INSET = 4;
const ESCAPE_CLAIM = keepKeys(["Escape"]);
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));
const JAR_REM = 11;
// The used value is about 1.25rem tall at 0.75rem from the floor: the fill covers it from 1.75rem up.
const COVERS_VALUE = 1.75;
const rise = (fraction: number) => `calc(${fraction} * (${JAR_REM}rem - ${INSET * 2}px))`;

const JarMeter: Component<JarMeterProps> = (props) => {
  const [draft, setDraft] = createSignal<number>();
  const [dragging, setDragging] = createSignal(false);
  const [ringed, setRinged] = createSignal(false);
  let cancelled = false;
  let pressing = false;
  let grab = 0;
  let line: HTMLDivElement | undefined;

  const limit = () => clamp(draft() ?? props.limit, props.step, props.max);
  const share = (n: number) => (props.max > 0 ? clamp(n / props.max, 0, 1) : 0);
  const over = () => props.used > limit();
  const fillRem = () => share(props.used) * (JAR_REM - (INSET * 2) / 16);
  const covered = () => fillRem() >= COVERS_VALUE;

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
    (rect.bottom - INSET - e.clientY) / (rect.height - INSET * 2);
  const valueAt = (fraction: number) => fraction * props.max;

  const drag = createDrag({
    disabled: () => props.busy === true,
    start: (e, rect) => {
      cancelled = false;
      setDragging(true);
      setRinged(false);
      const at = fractionAt(e, rect);
      const onLine = line?.contains(e.target as Node) ?? false;
      grab = onLine ? at - share(limit()) : 0;
      if (!onLine) range.setThumb(0, valueAt(at));
      focusWithoutTracking(line);
    },
    move: (e, rect) => {
      if (!cancelled) range.setThumb(0, valueAt(fractionAt(e, rect) - grab));
    },
    end: () => {
      setDragging(false);
      pressing = false;
      if (cancelled) cancelled = false;
      else commit();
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
      data-slot="jar-meter"
      data-state={over() ? "over" : "under"}
      class={cn("flex flex-col items-center gap-2.5 pr-16", props.class)}
    >
      <div
        data-slot="jar-meter-jar"
        class="bg-foreground/6 ring-border relative w-16 touch-none rounded-t-2xl rounded-b-[26px] ring-[1.5px] select-none ring-inset"
        style={{ height: `${JAR_REM}rem` }}
        data-claim={DRAG_CLAIM}
        onPointerDown={(e) => {
          pressing = e.button === 0;
          drag.onPointerDown(e);
        }}
        onPointerMove={drag.onPointerMove}
        onPointerUp={drag.onPointerUp}
        onPointerCancel={drag.onPointerCancel}
      >
        <span
          data-slot="jar-meter-lid"
          class="bg-foreground/15 absolute inset-x-[11px] -top-[7px] h-[7px] rounded-t-sm"
        />
        <span
          data-slot="jar-meter-liquid"
          class={cn(
            "absolute inset-x-1 bottom-1 rounded-t-[5px] rounded-b-[22px] transition-[height,background-color] duration-(--duration-morph) ease-(--ease-morph)",
            over()
              ? "bg-[linear-gradient(180deg,color-mix(in_oklab,var(--destructive)_70%,transparent),var(--destructive))]"
              : "bg-[linear-gradient(180deg,color-mix(in_oklab,var(--material-accent)_70%,transparent),var(--material-accent))]",
          )}
          style={{ height: `calc(${share(props.used)} * (100% - ${INSET * 2}px))` }}
        >
          <span
            data-slot="jar-meter-shine"
            class="bg-primary-foreground/35 absolute top-2 bottom-2.5 left-2 w-1.5 rounded-[3px]"
          />
        </span>
        <span
          data-slot="jar-meter-used"
          class={cn(
            "pointer-events-none absolute inset-x-0 text-center text-[13px] font-bold",
            !covered() && "text-foreground",
            covered() && over() && "text-destructive-foreground dark:text-background",
            covered() && !over() && "text-primary-foreground",
          )}
          style={{ bottom: covered() ? "0.75rem" : `calc(${fillRem()}rem + ${INSET * 2}px)` }}
        >
          {props.format(props.used)}
        </span>
        <div
          ref={line}
          role="slider"
          data-slot="jar-meter-limit"
          tabindex="0"
          aria-label={props.label}
          aria-orientation="vertical"
          aria-valuemin={props.step}
          aria-valuemax={props.max}
          aria-valuenow={limit()}
          aria-valuetext={props.format(limit())}
          aria-busy={props.busy ? "true" : undefined}
          data-claim={draft() === undefined ? RANGE_CLAIM : `${RANGE_CLAIM} ${ESCAPE_CLAIM}`}
          class={cn(
            "absolute -right-2.5 bottom-1 -left-1.5 h-0 cursor-ns-resize border-t-2 border-dashed outline-none",
            "transition-[translate,border-color] duration-(--duration-morph) ease-(--ease-morph)",
            dragging() && "transition-[border-color]",
            over() ? "border-destructive" : "border-foreground",
          )}
          style={{ translate: `0 calc(-1 * ${rise(share(limit()))})` }}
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
          <span data-slot="jar-meter-band" class="absolute -top-[22px] -right-12 left-0 h-11" />
          <span
            data-slot="jar-meter-grip"
            data-ring={ringed() ? "" : undefined}
            class={cn(
              "bg-foreground absolute -top-[13px] -right-3.5 grid size-6 place-items-center rounded-full shadow-md",
              ringed() && "ring-ring/50 ring-[3px]",
            )}
          >
            <Show
              when={props.busy}
              fallback={<span class="border-background h-1.5 w-2.5 border-y-2" />}
            >
              <Spinner class="text-background size-4 in-[.reduce-motion]:animate-none motion-reduce:animate-none" />
            </Show>
          </span>
          <span
            data-slot="jar-meter-value"
            class={cn(
              "absolute -top-3 left-[calc(100%+18px)] text-[13px] font-bold whitespace-nowrap",
              over() ? "text-destructive" : "text-foreground",
            )}
          >
            {props.format(limit())}
          </span>
        </div>
      </div>
      <span
        data-slot="jar-meter-label"
        class="text-muted-foreground inline-flex items-center gap-1.5 text-[13px] font-semibold"
      >
        <Show when={props.icon}>{(icon) => <Icon icon={icon()} width="16" height="16" />}</Show>
        {props.label}
      </span>
    </div>
  );
};

export { JarMeter };
export type { JarMeterProps };
