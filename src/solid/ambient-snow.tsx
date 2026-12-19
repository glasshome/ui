import {
  type Component,
  createMemo,
  createSignal,
  createUniqueId,
  For,
  onSettled,
  Show,
} from "solid-js";
import type { AmbientPlane } from "../lib/ambient-scenes.js";
import { seededSequence } from "../lib/seeded.js";
import { growDrift } from "../lib/snow-drift.js";

type Range = readonly [min: number, max: number];
type Point = readonly [x: number, y: number];

interface Depth {
  name: "far" | "mid" | "near";
  cap: number;
  diameter: Range;
  alpha: Range;
}

// Flakes per tile; each tile's size, speed and drift live with its loop in styles/globals.css.
const DEPTHS: readonly Depth[] = [
  { name: "far", cap: 8, diameter: [1.5, 2.3], alpha: [0.4, 0.6] },
  { name: "mid", cap: 8, diameter: [2.3, 3.3], alpha: [0.55, 0.8] },
  { name: "near", cap: 7, diameter: [3.3, 4.5], alpha: [0.75, 0.95] },
];

// A gradient stops at its tile's edge, so every flake keeps clear of it on the smallest tile, a swatch's far one.
const EDGE = 0.03;
const CANDIDATES = 12;

const round = (value: number, places: number) => {
  const scale = 10 ** places;
  return Math.round(value * scale) / scale;
};

const lerp = ([min, max]: Range, t: number) => min + (max - min) * t;

const wrappedGap = (a: number, b: number) => {
  const gap = Math.abs(a - b);
  return Math.min(gap, 1 - gap);
};

const distance = (a: Point, b: Point) => Math.hypot(wrappedGap(a[0], b[0]), wrappedGap(a[1], b[1]));

/** Best of several candidates across the tile's wrap, so any prefix stays spread and no clump repeats tile after tile. */
function spreadOverTile(count: number, next: () => number): Point[] {
  const points: Point[] = [];
  while (points.length < count) {
    let best: Point = [next(), next()];
    let bestGap = Math.min(...points.map((point) => distance(point, best)));
    for (let tries = 1; tries < CANDIDATES; tries++) {
      const candidate: Point = [next(), next()];
      const gap = Math.min(...points.map((point) => distance(point, candidate)));
      if (gap > bestGap) [best, bestGap] = [candidate, gap];
    }
    points.push(best);
  }
  return points;
}

const percentIn = (at: number) => round((EDGE + at * (1 - 2 * EDGE)) * 100, 2);

function flakeImage(depth: Depth, [x, y]: Point, next: () => number): string {
  const radius = lerp(depth.diameter, next()) / 2;
  const alpha = round(lerp(depth.alpha, next()), 2);
  return `radial-gradient(circle at ${percentIn(x)}% ${percentIn(y)}%, rgb(255 255 255 / ${alpha}) ${round(radius, 2)}px, transparent ${round(radius * 1.3 + 0.4, 2)}px)`;
}

const next = seededSequence(2026);
const SHEETS = DEPTHS.map((depth) => ({
  depth: depth.name,
  flakes: spreadOverTile(depth.cap, next).map((point) => flakeImage(depth, point, next)),
}));

function tileImage(flakes: readonly string[], intensity: number): string {
  const count = Math.round(Math.min(1, Math.max(0, intensity)) * flakes.length);
  return count > 0 ? flakes.slice(0, count).join(", ") : "none";
}

const PLANES: Record<AmbientPlane, readonly Depth["name"][]> = {
  back: ["far", "mid"],
  front: ["near"],
  pane: [],
};

/** Snow on a pane's top edge, redrawn to the pane's width and corner when either changes. */
const Drift: Component<{ seed: number; radius?: string }> = (props) => {
  const id = `ambient-drift-${createUniqueId()}`;
  const [width, setWidth] = createSignal<number>();
  const [radius, setRadius] = createSignal(0);
  let holder: HTMLDivElement | undefined;
  let corner: HTMLSpanElement | undefined;
  onSettled(() => {
    const scene = holder?.parentElement;
    if (!scene || !corner) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === corner) setRadius(entry.contentRect.width);
        else setWidth(entry.contentRect.width);
      }
    });
    observer.observe(scene);
    observer.observe(corner);
    return () => observer.disconnect();
  });
  const drift = createMemo(() => {
    const across = width();
    return across === undefined ? undefined : growDrift(across, radius(), props.seed);
  });
  return (
    <div
      data-slot="ambient-scene-drift"
      ref={(node) => {
        holder = node;
      }}
      style={{ "--_pane-radius": props.radius }}
    >
      <span
        data-part="corner"
        ref={(node) => {
          corner = node;
        }}
      />
      <Show when={drift()}>
        {(d) => (
          <svg
            width={d().width}
            height={d().height}
            viewBox={`0 0 ${d().width} ${d().height}`}
            style={{ top: `${-d().lift}px` }}
          >
            <defs>
              <linearGradient
                id={id}
                gradientUnits="userSpaceOnUse"
                x1="0"
                x2="0"
                y1={d().shadeFrom}
                y2={d().shadeTo}
              >
                <stop offset="0" data-tone="top" />
                <stop offset="0.42" data-tone="mid" />
                <stop offset="0.7" data-tone="shade" />
                <stop offset="1" data-tone="deep" />
              </linearGradient>
              <filter id={`${id}-shadow`} x="-5%" y="-60%" width="110%" height="300%">
                <feDropShadow dx="0" dy="2.2" stdDeviation="2.2" data-tone="shadow" />
              </filter>
              <filter id={`${id}-soft`}>
                <feGaussianBlur stdDeviation="0.35" />
              </filter>
              <filter id={`${id}-lumps`} x="-5%" y="-50%" width="110%" height="200%">
                <feGaussianBlur stdDeviation="1.5" />
              </filter>
              <clipPath id={`${id}-body`}>
                <path d={d().body} />
              </clipPath>
            </defs>
            <g filter={`url(#${id}-shadow)`}>
              <path d={d().body} fill={`url(#${id})`} filter={`url(#${id}-soft)`} />
            </g>
            <g clip-path={`url(#${id}-body)`}>
              <g filter={`url(#${id}-lumps)`}>
                <path d={d().pockets} data-part="pockets" />
                <path d={d().bulges} data-part="bulges" />
              </g>
            </g>
            <path d={d().crest} data-part="crest" filter={`url(#${id}-soft)`} />
            <g data-part="glints">
              <For each={d().glints}>
                {(glint) => <circle cx={glint.x} cy={glint.y} r={glint.r} opacity={glint.alpha} />}
              </For>
            </g>
          </svg>
        )}
      </Show>
    </div>
  );
};

const Fall: Component<{ intensity: number; plane?: AmbientPlane }> = (props) => (
  <For each={SHEETS.filter((sheet) => !props.plane || PLANES[props.plane].includes(sheet.depth))}>
    {(sheet) => {
      const image = createMemo(() => tileImage(sheet.flakes, props.intensity));
      return (
        <div
          data-slot="ambient-scene-layer"
          data-depth={sheet.depth}
          // The sealed realm refuses background-image as an inline property; a custom one passes.
          style={{ "--ambient-flakes": image() }}
        />
      );
    }}
  </For>
);

export const SnowScene: Component<{
  intensity: number;
  plane?: AmbientPlane;
  seed?: number;
  radius?: string;
}> = (props) => (
  <Show
    when={props.plane === "pane"}
    fallback={<Fall intensity={props.intensity} plane={props.plane} />}
  >
    <Drift seed={props.seed ?? 0} radius={props.radius} />
  </Show>
);
