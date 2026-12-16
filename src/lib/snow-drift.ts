import { seededSequence } from "./seeded.js";

type Point = readonly [x: number, y: number];

const round = (value: number, places: number) => {
  const scale = 10 ** places;
  return Math.round(value * scale) / scale;
};

const TAU = Math.PI * 2;
// Lump wavelengths in px and their weights; no common period, so a wide pane never shows a repeat.
const WAVES = [
  [211, 0.55],
  [127, 0.3],
  [83, 0.15],
] as const;
// Short ripples along the crest, [wavelength, height] in px: settled snow is never one smooth line.
const RIPPLES = [
  [23, 0.42],
  [14, 0.28],
  [9, 0.16],
] as const;
// Rows sit 16px apart; a taller drift reaches the widget above.
const DRIFT_TALLEST = 12.5;
const KNEE = DRIFT_TALLEST * 0.7;
const NARROWEST = 60;

interface Glint {
  x: number;
  y: number;
  r: number;
  alpha: number;
}

interface DriftShape {
  width: number;
  height: number;
  lift: number;
  body: string;
  crest: string;
  /** Soft lumps in the snow's body: where it bulges toward the light, and the pockets beside them. */
  bulges: string;
  pockets: string;
  glints: Glint[];
  shadeFrom: number;
  shadeTo: number;
}

const bump = (x: number, at: number, width: number) => Math.exp(-(((x - at) / width) ** 2));
const pillow = (d: number, length: number) =>
  d >= length ? 1 : Math.sqrt(Math.max(0, 1 - (1 - d / length) ** 2));
// Peaks past the knee round off toward the tallest; lower snow keeps its shape.
const capped = (h: number) =>
  h <= KNEE ? h : KNEE + (DRIFT_TALLEST - KNEE) * Math.tanh((h - KNEE) / (DRIFT_TALLEST - KNEE));
const ellipse = (cx: number, cy: number, rx: number, ry: number) =>
  `M${round(cx - rx, 1)} ${round(cy, 1)}a${round(rx, 1)} ${round(ry, 1)} 0 1 0 ${round(2 * rx, 1)} 0a${round(rx, 1)} ${round(ry, 1)} 0 1 0 ${round(-2 * rx, 1)} 0Z`;
const polyline = (points: readonly Point[]) =>
  points.map(([x, y], i) => `${i ? "L" : "M"}${round(x, 1)} ${round(y, 1)}`).join("");

/** Snow settled on a pane's top edge and curled over its front: lumps, a few drips, soft ends that follow the corners. */
export function growDrift(width: number, radius: number, seed: number): DriftShape | undefined {
  if (width < NARROWEST) return undefined;
  const next = seededSequence(seed ^ 0x9e3779b9);
  const tall = Math.min(
    DRIFT_TALLEST,
    Math.max(9, Math.min(16, width * 0.022)) * (0.85 + next() * 0.3),
  );
  const over = Math.max(3, tall * 0.42);
  const start = next() < 0.75 ? radius * (0.12 + next() * 0.3) : radius + next() * width * 0.12;
  const stop =
    next() < 0.75 ? width - radius * (0.12 + next() * 0.3) : width - radius - next() * width * 0.12;
  const edge = (x: number) => {
    const into = x < radius ? radius - x : x > width - radius ? x - (width - radius) : 0;
    return into > 0 ? radius - Math.sqrt(Math.max(0, radius * radius - into * into)) : 0;
  };
  const waves = WAVES.map(([length, weight]) => ({
    length: length * (0.8 + next() * 0.4),
    phase: next() * TAU,
    weight,
  }));
  const clumps = Array.from({ length: 1 + Math.floor(next() * 3) }, () => ({
    at: start + next() * (stop - start),
    width: 18 + next() * 36,
    height: 0.15 + next() * 0.25,
  }));
  const swell = (x: number) =>
    0.82 +
    0.18 * waves.reduce((sum, w) => sum + w.weight * Math.sin((x / w.length) * TAU + w.phase), 0) +
    clumps.reduce((sum, c) => sum + c.height * bump(x, c.at, c.width), 0);
  const drips = Array.from({ length: 2 + Math.floor(next() * 3) }, () => ({
    at: start + radius + next() * Math.max(1, stop - start - 2 * radius),
    width: 5 + next() * 9,
    height: 0.45 + next() * 0.8,
  }));
  const sway = next() * TAU;
  const hang = (x: number) =>
    over * (0.78 + 0.22 * Math.sin(x / 41 + sway)) +
    drips.reduce((sum, d) => sum + d.height * over * bump(x, d.at, d.width), 0);
  const ends = [
    Math.max(radius, 12) * (1 + next() * 0.8),
    Math.max(radius, 12) * (1 + next() * 0.8),
  ];
  const end = (x: number) =>
    Math.min(pillow(x - start, ends[0] ?? 12), pillow(stop - x, ends[1] ?? 12));
  const lift = tall * 1.5 + 6;
  const textureNext = seededSequence(seed ^ 0x85ebca6b);
  const ripples = RIPPLES.map(([length, height]) => ({
    length: length * (0.8 + textureNext() * 0.4),
    phase: textureNext() * TAU,
    height,
  }));
  const nubs = Array.from({ length: Math.max(1, Math.round(width / 45)) }, () => ({
    at: start + textureNext() * (stop - start),
    width: 2.4 + textureNext() * 3,
    height: 0.35 + textureNext() * 0.7,
  }));
  const grain = (x: number) =>
    ripples.reduce((sum, r) => sum + r.height * Math.sin((x / r.length) * TAU + r.phase), 0) +
    nubs.reduce((sum, n) => sum + n.height * bump(x, n.at, n.width), 0);
  const crestAt = (x: number) => lift + edge(x) - capped(end(x) * (tall * swell(x) + grain(x)));
  const hemAt = (x: number) => lift + edge(x) + hang(x) * end(x) ** 0.7;
  const steps = Math.ceil((stop - start) / 2);
  const crest: Point[] = [];
  const hem: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = start + ((stop - start) * i) / steps;
    crest.push([x, crestAt(x)]);
    hem.push([x, hemAt(x)]);
  }
  const bulges: string[] = [];
  const pockets: string[] = [];
  for (let i = 0; i < width / 8; i++) {
    const x = start + 3 + textureNext() * Math.max(1, stop - start - 6);
    const top = crestAt(x) + 1;
    const room = hemAt(x) - 0.5 - top;
    if (room < 3) continue;
    const y = top + textureNext() * room;
    const rx = 3 + textureNext() * 3.5;
    const ry = rx * (0.45 + textureNext() * 0.25);
    bulges.push(ellipse(x - rx * 0.3, y - ry * 0.4, rx, ry));
    pockets.push(ellipse(x + rx * 0.35, y + ry * 0.5, rx * 0.9, ry * 0.85));
  }
  const glints: Glint[] = [];
  for (let i = 0; i < width / 28; i++) {
    const x = start + next() * (stop - start);
    const depth = lift + edge(x) - crestAt(x);
    const glint = {
      x: round(x, 1),
      y: round(lift + edge(x) - depth * (0.3 + next() * 0.55), 1),
      r: round(0.45 + next() * 0.5, 2),
      alpha: round(0.6 + next() * 0.4, 2),
    };
    if (depth >= 5) glints.push(glint);
  }
  return {
    width,
    height: lift + radius + over * 3 + 12,
    lift,
    body: `${polyline(crest)}${polyline(hem.reverse()).replace(/^M/, "L")}Z`,
    crest: polyline(crest),
    bulges: bulges.join(""),
    pockets: pockets.join(""),
    glints,
    shadeFrom: round(lift - tall * 1.25, 1),
    shadeTo: round(lift + over * 1.7, 1),
  };
}
