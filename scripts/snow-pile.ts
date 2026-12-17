// bun scripts/snow-pile.ts: draws the snow the scene piles in a pane's bottom-right corner into src/styles/ambient/.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright";

// CSS px at SCALE device px each, so a 2x screen stays sharp at the widest the CSS lays it (230px).
const WIDTH = 180;
const HEIGHT = 135;
const SCALE = 3;
const SEEDS = [2026, 1207, 3141];
const QUALITY = 0.86;

type Rgb = readonly [r: number, g: number, b: number];
const WHITE: Rgb = [255, 255, 255];

// The drift's tones in ambient-frost.css, so the snow in the corner is the snow on top.
const LOOKS = {
  light: {
    top: WHITE,
    mid: [248, 251, 255] as Rgb,
    shade: [216, 228, 244] as Rgb,
    deep: [183, 202, 228] as Rgb,
    glints: 0,
  },
  dark: {
    top: WHITE,
    mid: [238, 243, 251] as Rgb,
    shade: [194, 210, 234] as Rgb,
    deep: [159, 181, 214] as Rgb,
    glints: 13,
  },
} as const;
type Look = (typeof LOOKS)[keyof typeof LOOKS];

function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hash = (ix: number, iy: number, s: number) => {
  let h = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(s, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
};

function noise(x: number, y: number, s: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy, s);
  const b = hash(ix + 1, iy, s);
  const c = hash(ix, iy + 1, s);
  const d = hash(ix + 1, iy + 1, s);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

// Gradient noise: shading by its slope leaves no lattice squares, which value noise does.
function perlin(x: number, y: number, s: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  const dot = (gx: number, gy: number, dx: number, dy: number) => {
    const a = hash(gx, gy, s) * Math.PI * 2;
    return Math.cos(a) * dx + Math.sin(a) * dy;
  };
  const u = fade(fx);
  const v = fade(fy);
  const top = dot(ix, iy, fx, fy) + (dot(ix + 1, iy, fx - 1, fy) - dot(ix, iy, fx, fy)) * u;
  const bottom =
    dot(ix, iy + 1, fx, fy - 1) +
    (dot(ix + 1, iy + 1, fx - 1, fy - 1) - dot(ix, iy + 1, fx, fy - 1)) * u;
  return top + (bottom - top) * v;
}

const smooth = (from: number, to: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

const mix = (a: Rgb, b: Rgb, t: number): Rgb => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

const bump = (u: number, at: number, width: number, height: number) =>
  height * Math.exp(-(((u - at) / width) ** 2));

/** The snow's height above the bottom edge at x: a mound in the corner rolling into a lumpy bank that thins out leftward. */
function surface(seed: number) {
  const next = seeded(seed);
  const lumps = Array.from({ length: 3 }, (_, i) => ({
    at: 30 + i * 28 + next() * 16,
    width: 10 + next() * 11,
    height: 2.2 + next() * 3.8,
  }));
  const mound = 19 + next() * 8;
  const span = 40 + next() * 12;
  const base = 9 + next() * 3;
  const reach = 72 + next() * 22;
  const clumps = Array.from({ length: 9 }, () => ({
    at: 3 + next() * 120,
    width: 3.2 + next() * 3,
    height: 0.5 + next() * 1,
  }));
  return (x: number) => {
    const u = WIDTH - x;
    const corner = mound * Math.exp(-((u / span) ** 2.6));
    const bank = base * Math.exp(-((u / reach) ** 1.6));
    const bumps = lumps.reduce((sum, l) => sum + bump(u, l.at, l.width, l.height), 0);
    const ripple = 1.1 * (noise(u / 17, 0.5, seed) - 0.5) * Math.min(1, bank / 4);
    const even = corner + bank + bumps * Math.exp(-((u / (reach * 1.3)) ** 2)) + ripple;
    const clumped = clumps.reduce((sum, c) => sum + bump(u, c.at, c.width, c.height), 0);
    const edge = 1.6 * perlin(u / 9, 0.37, seed + 11) + 0.7 * perlin(u / 4.2, 3.71, seed + 13);
    // Clumps ride only where the snow lies deep enough to carry them, so the thin end stays one soft line.
    return Math.max(0, even + smooth(2.5, 8, even) * (clumped + edge));
  };
}

// Depth into the snow at which each tone takes over from the one above it.
const BANDS = [
  { from: 0.8, to: 5, near: "top", far: "mid" },
  { from: 5, to: 13, near: "mid", far: "shade" },
  { from: 13, to: 26, near: "shade", far: "deep" },
] as const;

function toneAt(look: Look, band: number): Rgb {
  let color: Rgb = look.top;
  for (const b of BANDS)
    if (band > b.from) color = mix(look[b.near], look[b.far], smooth(b.from, b.to, band));
  return color;
}

/** How much a point in the snow faces the light (up to 0.4) or turns from it (down to -0.4). */
function lumpLight(seed: number) {
  const lumps = (x: number, y: number) =>
    0.65 * perlin(x / 7, y / 6, seed + 21) + 0.35 * perlin(x / 3.4, y / 3, seed + 23);
  return (x: number, y: number, depth: number) => {
    const gx = lumps(x + 0.5, y) - lumps(x - 0.5, y);
    const gy = lumps(x, y + 0.5) - lumps(x, y - 0.5);
    const facing = Math.max(-1, Math.min(1, 4.5 * (0.55 * gx + 0.8 * gy)));
    return facing * 0.4 * smooth(0.5, 3, depth);
  };
}

type Glint = { x: number; y: number; r: number };

function glintsOn(lift: (x: number) => number, seed: number, count: number) {
  const next = seeded(seed ^ 0x5bd1e995);
  const glints: Glint[] = [];
  for (let tries = 0; glints.length < count && tries < 5000; tries++) {
    const x = 20 + next() * (WIDTH - 24);
    const h = lift(x);
    if (h < 9) continue;
    glints.push({ x, y: HEIGHT - h + 1.5 + next() * 4, r: 0.35 + next() * 0.55 });
  }
  return glints;
}

const shineOn = (color: Rgb, glints: readonly Glint[], x: number, y: number) =>
  glints.reduce<Rgb>((lit, g) => {
    const shine = 1 - smooth(g.r * 0.6, g.r + 0.5, Math.hypot(x - g.x, y - g.y));
    return shine > 0 ? mix(lit, WHITE, shine) : lit;
  }, color);

/** The color and cover of the snow at a point, in CSS px. */
function shader(seed: number, look: Look) {
  const lift = surface(seed);
  const light = lumpLight(seed);
  const glints = glintsOn(lift, seed, look.glints);
  return (x: number, y: number): [Rgb, number] => {
    const h = lift(x);
    const depth = y - (HEIGHT - h);
    const band = depth + 4 * smooth(0, 4, depth) * perlin(x / 11, y / 7, seed + 31);
    let color = toneAt(look, band);
    if (depth > 0) {
      const lit = light(x, y, depth);
      color = lit > 0 ? mix(color, look.top, lit) : mix(color, look.deep, -lit * 0.8);
    }
    const body =
      1 + 0.035 * (noise(x / 16, y / 16, seed + 5) - 0.5) + 0.03 * perlin(x / 5, y / 4, seed + 7);
    color = shineOn([color[0] * body, color[1] * body, color[2] * body], glints, x, y);
    return [color, smooth(-0.7, 0.7, depth) * smooth(0, 2.5, h)];
  };
}

function pile(seed: number, look: Look) {
  const width = WIDTH * SCALE;
  const height = HEIGHT * SCALE;
  const rgba = new Uint8ClampedArray(width * height * 4);
  const shade = shader(seed, look);
  for (let py = 0; py < height; py++)
    for (let px = 0; px < width; px++) {
      const [color, cover] = shade((px + 0.5) / SCALE, (py + 0.5) / SCALE);
      rgba.set([color[0], color[1], color[2], 0.96 * cover * 255], (py * width + px) * 4);
    }
  return { rgba, width, height };
}

const out = resolve(import.meta.dir, "../src/styles/ambient");
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  for (const [i, seed] of SEEDS.entries())
    for (const [scheme, look] of Object.entries(LOOKS)) {
      const art = pile(seed, look);
      const webp: string = await page.evaluate(
        async ({ rgba, width, height, quality }) => {
          const canvas = new OffscreenCanvas(width, height);
          const context = canvas.getContext("2d");
          if (!context) throw new Error("no 2d context");
          const bytes = Uint8ClampedArray.from(atob(rgba), (c) => c.charCodeAt(0));
          context.putImageData(new ImageData(bytes, width, height), 0, 0);
          const blob = await canvas.convertToBlob({ type: "image/webp", quality });
          let binary = "";
          for (const byte of new Uint8Array(await blob.arrayBuffer()))
            binary += String.fromCharCode(byte);
          return btoa(binary);
        },
        {
          rgba: Buffer.from(art.rgba).toString("base64"),
          width: art.width,
          height: art.height,
          quality: QUALITY,
        },
      );
      const file = resolve(out, `snow-pile-${scheme}-${i}.webp`);
      writeFileSync(file, Buffer.from(webp, "base64"));
      console.log(file, `${Math.round(Buffer.from(webp, "base64").length / 1024)} KB`);
    }
} finally {
  await browser.close();
}
