import { type Component, createSignal } from "solid-js";
import { type JSX } from "@solidjs/web";
import { claimKeys } from "../lib/behavior/claims.js";
import { FOCUS_RING } from "../lib/input-classes.js";
import { THUMB_COLOR_RING } from "../lib/thumb-classes.js";
import { cn } from "../lib/utils.js";
import { useUiFormat, useUiText } from "./locale.js";

const PIN = 34;
const WHITE = { h: 0, s: 0 };
const THUMB = 38;
/* The bar keeps its thumb this far from each end, so a press maps to the same span. */
const THUMB_INSET = 28;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const DISC_CLAIM = claimKeys(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"]);
const BAR_CLAIM = claimKeys(["ArrowLeft", "ArrowRight"]);

/* Hue 0 at three o'clock, turning clockwise, the direction the conic gradient paints. */
const discBackground =
  "radial-gradient(closest-side, #fff, rgb(255 255 255 / 0) 100%), conic-gradient(from 90deg, hsl(0 100% 50%), hsl(60 100% 50%), hsl(120 100% 50%), hsl(180 100% 50%), hsl(240 100% 50%), hsl(300 100% 50%), hsl(360 100% 50%))";

interface ColorDiscValue {
  /** Hue in degrees, 0 to 360. */
  h: number;
  /** Saturation in percent, 0 to 100. */
  s: number;
}

interface ColorDiscProps {
  /** The colour shown and moved: its hue is the direction from the centre, its saturation the distance. */
  value?: ColorDiscValue;
  onChange?: (value: ColorDiscValue) => void;
  onChangeEnd?: (value: ColorDiscValue) => void;
  /** Diameter in px. */
  size?: number;
  disabled?: boolean;
  class?: string;
  "aria-label"?: string;
}

/**
 * A colour disc: hue around it, saturation from the white centre to the rim, one thumb for both.
 */
const ColorDisc: Component<ColorDiscProps> = (props) => {
  const text = useUiText();
  const size = () => props.size ?? 260;
  const radius = () => size() / 2;
  const value = () => props.value ?? WHITE;
  const place = (hue: number, saturation: number) => {
    const a = (hue * Math.PI) / 180;
    const r = (clamp(saturation, 0, 100) / 100) * (radius() - PIN / 2);
    return { x: radius() + r * Math.cos(a), y: radius() + r * Math.sin(a) };
  };
  const thumb = () => place(value().h, value().s);
  const [dragging, setDragging] = createSignal(false);
  let last: ColorDiscValue | undefined;
  const colourAt = (e: PointerEvent, el: HTMLElement): ColorDiscValue => {
    const box = el.getBoundingClientRect();
    const dx = e.clientX - (box.left + box.width / 2);
    const dy = e.clientY - (box.top + box.height / 2);
    const hue = ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360;
    const saturation = clamp((Math.hypot(dx, dy) / (box.width / 2 - PIN / 2)) * 100, 0, 100);
    last = { h: Math.round(hue), s: Math.round(saturation) };
    return last;
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (props.disabled) return;
    const step = e.shiftKey ? 10 : 2;
    const { h, s } = value();
    const next =
      e.key === "ArrowLeft"
        ? { h: (h - step + 360) % 360, s }
        : e.key === "ArrowRight"
          ? { h: (h + step) % 360, s }
          : e.key === "ArrowUp"
            ? { h, s: clamp(s + step, 0, 100) }
            : e.key === "ArrowDown"
              ? { h, s: clamp(s - step, 0, 100) }
              : undefined;
    if (!next) return;
    e.preventDefault();
    const rounded = { h: Math.round(next.h), s: Math.round(next.s) };
    props.onChange?.(rounded);
    props.onChangeEnd?.(rounded);
  };

  return (
    <div
      data-slot="color-disc"
      class={cn(
        "relative touch-none rounded-full select-none",
        props.disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
        props.class,
      )}
      style={{
        width: `${size()}px`,
        height: `${size()}px`,
        background: discBackground,
        "box-shadow": "inset 0 0 0 1px rgb(255 255 255 / 0.15)",
      }}
      onPointerDown={(e) => {
        if (props.disabled || e.button !== 0) return;
        const el = e.currentTarget;
        el.setPointerCapture?.(e.pointerId);
        setDragging(true);
        props.onChange?.(colourAt(e, el));
      }}
      onPointerMove={(e) => {
        if (dragging()) props.onChange?.(colourAt(e, e.currentTarget));
      }}
      onPointerUp={(e) => {
        if (!dragging()) return;
        setDragging(false);
        props.onChangeEnd?.(colourAt(e, e.currentTarget));
      }}
      onPointerCancel={() => {
        if (!dragging()) return;
        setDragging(false);
        if (last) props.onChangeEnd?.(last);
      }}
    >
      <div
        role="slider"
        tabindex={props.disabled ? -1 : 0}
        aria-label={props["aria-label"] ?? text("ui.color-disc.label")}
        aria-valuemin={0}
        aria-valuemax={360}
        aria-valuenow={Math.round(value().h)}
        aria-valuetext={text("ui.color-disc.value", {
          hue: Math.round(value().h),
          saturation: Math.round(value().s),
        })}
        data-slot="color-disc-thumb"
        class={cn(
          "absolute rounded-full shadow-[0_2px_8px_rgb(0_0_0/0.45)]",
          THUMB_COLOR_RING,
          FOCUS_RING,
        )}
        style={{
          left: `${thumb().x}px`,
          top: `${thumb().y}px`,
          width: `${THUMB}px`,
          height: `${THUMB}px`,
          translate: "-50% -50%",
          background: `hsl(${value().h} 100% ${100 - value().s / 2}%)`,
          "pointer-events": "none",
        }}
        data-claim={props.disabled ? undefined : DISC_CLAIM}
        onKeyDown={onKeyDown}
      />
    </div>
  );
};

interface TemperatureBarProps {
  /** The white shown, in Kelvin. */
  value: number;
  min?: number;
  max?: number;
  onChange?: (kelvin: number) => void;
  onChangeEnd?: (kelvin: number) => void;
  disabled?: boolean;
  class?: string;
  "aria-label"?: string;
}

type Rgb = readonly [number, number, number];
const WARM: Rgb = [255, 159, 63];
const MID: Rgb = [255, 244, 230];
const COOL: Rgb = [214, 230, 255];

/** Kelvin to a display colour, for the bar's paint only. */
function kelvinToCss(kelvin: number): string {
  const t = clamp((kelvin - 2000) / 4500, 0, 1);
  const [a, b] = t < 0.5 ? [WARM, MID] : [MID, COOL];
  const u = t < 0.5 ? t * 2 : (t - 0.5) * 2;
  const mix = (i: 0 | 1 | 2) => Math.round(a[i] + (b[i] - a[i]) * u);
  return `rgb(${mix(0)} ${mix(1)} ${mix(2)})`;
}

/** Warm to cool white on one bar, in Kelvin, over the span the lamps can reach. */
const TemperatureBar: Component<TemperatureBarProps> = (props) => {
  const text = useUiText();
  const format = useUiFormat();
  const min = () => props.min ?? 2000;
  const max = () => props.max ?? 6500;
  const span = () => Math.max(max() - min(), 1);
  const pos = (k: number) => ((clamp(k, min(), max()) - min()) / span()) * 100;
  const [dragging, setDragging] = createSignal(false);
  let last: number | undefined;
  const kelvinAt = (e: PointerEvent, el: HTMLElement) => {
    const box = el.getBoundingClientRect();
    const t = clamp(
      (e.clientX - box.left - THUMB_INSET) / Math.max(box.width - 2 * THUMB_INSET, 1),
      0,
      1,
    );
    last = clamp(Math.round((min() + t * span()) / 50) * 50, min(), max());
    return last;
  };
  const gradient = (): JSX.CSSProperties => ({
    background: `linear-gradient(90deg, ${kelvinToCss(min())}, ${kelvinToCss((min() + max()) / 2)}, ${kelvinToCss(max())})`,
  });
  return (
    <div
      data-slot="temperature-bar"
      class={cn(
        "relative h-14 w-full touch-none rounded-full select-none",
        props.disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
        props.class,
      )}
      style={gradient()}
      onPointerDown={(e) => {
        if (props.disabled || e.button !== 0) return;
        e.currentTarget.setPointerCapture?.(e.pointerId);
        setDragging(true);
        props.onChange?.(kelvinAt(e, e.currentTarget));
      }}
      onPointerMove={(e) => {
        if (dragging()) props.onChange?.(kelvinAt(e, e.currentTarget));
      }}
      onPointerUp={(e) => {
        if (!dragging()) return;
        setDragging(false);
        props.onChangeEnd?.(kelvinAt(e, e.currentTarget));
      }}
      onPointerCancel={() => {
        if (!dragging()) return;
        setDragging(false);
        if (last !== undefined) props.onChangeEnd?.(last);
      }}
    >
      <div
        role="slider"
        tabindex={props.disabled ? -1 : 0}
        aria-label={props["aria-label"] ?? text("ui.temperature-bar.label")}
        aria-valuemin={min()}
        aria-valuemax={max()}
        aria-valuenow={props.value}
        aria-valuetext={text("ui.temperature-bar.value", {
          kelvin: format.number(props.value, { useGrouping: false }),
        })}
        data-slot="temperature-bar-thumb"
        data-claim={props.disabled ? undefined : BAR_CLAIM}
        class={cn(
          "pointer-events-none absolute top-1/2 rounded-full",
          THUMB_COLOR_RING,
          FOCUS_RING,
        )}
        style={{
          left: `calc(${THUMB_INSET}px + (100% - ${2 * THUMB_INSET}px) * ${pos(props.value) / 100})`,
          width: `${THUMB}px`,
          height: `${THUMB}px`,
          translate: "-50% -50%",
          background: kelvinToCss(props.value),
        }}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 500 : 100;
          const d = e.key === "ArrowRight" ? step : e.key === "ArrowLeft" ? -step : 0;
          if (!d || props.disabled) return;
          e.preventDefault();
          const k = clamp(props.value + d, min(), max());
          props.onChange?.(k);
          props.onChangeEnd?.(k);
        }}
      />
    </div>
  );
};

export { ColorDisc, TemperatureBar };
