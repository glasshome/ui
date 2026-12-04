import { type Component, createMemo, For, type JSX } from "solid-js";

const SNOW_FLAKE_CAP = 60;

function seededSequence(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (value: number, places: number) => {
  const scale = 10 ** places;
  return Math.round(value * scale) / scale;
};

function flakeStyle(next: () => number): JSX.CSSProperties {
  const depth = next();
  const phase = round(next(), 4);
  const seconds = round(20 - depth * 10, 2);
  return {
    left: `${round(next() * 100, 2)}%`,
    width: `${round(1.5 + depth * 3, 2)}px`,
    opacity: `${round(0.4 + depth * 0.5, 2)}`,
    transform: `translate3d(0, ${round(phase * 100, 2)}%, 0)`,
    "animation-duration": `${seconds}s`,
    // The sealed realm refuses rotate and animation-delay as inline properties; custom ones pass.
    "--ambient-delay": `${round(-phase * seconds, 3)}s`,
    "--ambient-tilt": `${round((next() - 0.5) * 6, 2)}deg`,
  };
}

const next = seededSequence(2026);
const FLAKES = Array.from({ length: SNOW_FLAKE_CAP }, () => flakeStyle(next));

const flakeCount = (intensity: number) =>
  Math.round(Math.min(1, Math.max(0, intensity)) * SNOW_FLAKE_CAP);

export const SnowScene: Component<{ intensity: number }> = (props) => {
  const flakes = createMemo(() => FLAKES.slice(0, flakeCount(props.intensity)));
  return (
    <For each={flakes()}>{(style) => <span data-slot="ambient-scene-flake" style={style} />}</For>
  );
};
