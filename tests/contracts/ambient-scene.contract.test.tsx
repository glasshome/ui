import "../real-time-animations";
import { cleanup, render } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { commands } from "vitest/browser";
import { startMotionWindow } from "../../src/index.js";
import { AmbientScene } from "../../src/solid/index.js";
import { afterTest } from "../harness/leaks";
import { mountScenario, settle } from "../harness/mount";

afterEach(async () => {
  cleanup();
  await commands.emulateMedia({ reducedMotion: "no-preference" });
});

const layers = () => [
  ...document.querySelectorAll<HTMLElement>('[data-slot="ambient-scene-layer"]'),
];
const loopOf = (layer: HTMLElement) => {
  const [loop, ...more] = layer.getAnimations();
  if (!loop || more.length) throw new Error(`a layer runs ${more.length + (loop ? 1 : 0)} loops`);
  return loop;
};
const playStates = () => new Set(layers().map((layer) => loopOf(layer).playState));
const tileHeightOf = (layer: HTMLElement) =>
  parseFloat(getComputedStyle(layer).backgroundSize.split(" ")[1] ?? "");
/** How far down one tile a layer has fallen along its own axis, 0 at rest and 1 a whole tile. */
const fallOf = (layer: HTMLElement) =>
  new DOMMatrixReadOnly(getComputedStyle(layer).transform).m42 / tileHeightOf(layer);
const falls = () => layers().map(fallOf);
const rounded = ({ a, b, c, d, e, f }: DOMMatrixReadOnly) =>
  [a, b, c, d, e, f].map((value) => Math.round(value * 1000) / 1000 + 0);
const rests = () =>
  layers().map((layer) => rounded(new DOMMatrixReadOnly(getComputedStyle(layer).transform)));

function live(): void {
  afterTest(startMotionWindow());
}

function keyframesNamed(name: string): CSSKeyframesRule | undefined {
  for (const sheet of document.styleSheets) {
    for (const rule of sheet.cssRules) {
      if (rule instanceof CSSKeyframesRule && rule.name === name) return rule;
    }
  }
  return undefined;
}

const ANIMATED_KEYS = new Set(["offset", "computedOffset", "easing", "composite"]);

/** The stage corners a layer's transformed box misses, read in the layer's own frame. */
function cornersMissed(layer: HTMLElement): string[] {
  const stage = layer.parentElement;
  if (!stage) throw new Error("no stage");
  const style = getComputedStyle(layer);
  const [originX = 0, originY = 0] = style.transformOrigin.split(" ").map(parseFloat);
  const inverse = new DOMMatrixReadOnly(style.transform).inverse();
  const missed: string[] = [];
  for (const [x, y] of [
    [0, 0],
    [stage.clientWidth, 0],
    [0, stage.clientHeight],
    [stage.clientWidth, stage.clientHeight],
  ] as const) {
    const local = inverse.transformPoint(
      new DOMPoint(x - layer.offsetLeft - originX, y - layer.offsetTop - originY),
    );
    const u = local.x + originX;
    const v = local.y + originY;
    const inside =
      u >= -0.5 && u <= layer.offsetWidth + 0.5 && v >= -0.5 && v <= layer.offsetHeight + 0.5;
    if (!inside) missed.push(`${layer.dataset.depth} misses (${x}, ${y})`);
  }
  return missed;
}

describe("AmbientScene contract", () => {
  it("AS1 outside the motion window three layers each hold one paused transform loop that moves one tile down its own axis", async () => {
    await mountScenario("AmbientScene", "behind-a-widget");
    expect(layers().map((layer) => layer.dataset.depth)).toEqual(["far", "mid", "near"]);
    for (const layer of layers()) {
      const loop = loopOf(layer);
      expect(loop.playState).toBe("paused");
      expect(loop.effect?.getComputedTiming().iterations).toBe(Infinity);
      const frames = loop.effect instanceof KeyframeEffect ? loop.effect.getKeyframes() : [];
      const animated = frames.flatMap((f) => Object.keys(f).filter((k) => !ANIMATED_KEYS.has(k)));
      expect(new Set(animated)).toEqual(new Set(["transform"]));
      const keyframes = keyframesNamed(loop instanceof CSSAnimation ? loop.animationName : "");
      expect(keyframes?.cssText ?? "").toMatch(/^@keyframes /);
      expect(keyframes?.cssText).not.toContain("var(");
      const [first, last] = [frames[0], frames.at(-1)].map(
        (frame) => new DOMMatrixReadOnly(String(frame?.transform)),
      );
      const step = first?.inverse().multiply(last ?? new DOMMatrixReadOnly());
      expect(step && rounded(step), layer.dataset.depth).toEqual([
        1,
        0,
        0,
        1,
        0,
        tileHeightOf(layer),
      ]);
    }
  });

  it("AS2 while the motion window is live every layer falls", async () => {
    await mountScenario("AmbientScene", "behind-a-widget");
    live();
    expect(playStates()).toEqual(new Set(["running"]));
  });

  it("AS3 when the window ends every layer pauses where it fell and stays", async () => {
    await mountScenario("AmbientScene", "behind-a-widget");
    const atRest = falls();
    const stop = startMotionWindow();
    afterTest(stop);
    for (const layer of layers()) {
      const loop = loopOf(layer);
      loop.currentTime = Number(loop.currentTime ?? 0) + 2_500;
    }
    const fell = falls();
    stop();
    await settle();
    expect(playStates()).toEqual(new Set(["paused"]));
    const held = falls();
    held.forEach((at, i) => {
      expect(Math.abs(at - (fell[i] ?? 0)), `layer ${i}`).toBeLessThan(0.02);
      expect(Math.abs(at - (atRest[i] ?? 0)), `layer ${i}`).toBeGreaterThan(0.05);
    });
    await settle();
    expect(falls()).toEqual(held);
  });

  it("AS4 under reduced motion, reduce-motion, reduce-blur or a still preview no layer animates and each rests where the paused loop holds it", async () => {
    await mountScenario("AmbientScene", "behind-a-widget");
    const paused = rests();
    const html = document.documentElement;
    const stage = document.querySelector<HTMLElement>('[data-slot="ambient-scene"]')?.parentElement;
    if (!stage) throw new Error("no stage around the ambient layer");
    afterTest(() => html.classList.remove("reduce-motion", "reduce-blur"));
    const STILL: Array<[string, (on: boolean) => Promise<void> | void]> = [
      [
        "prefers-reduced-motion",
        (on) => commands.emulateMedia({ reducedMotion: on ? "reduce" : "no-preference" }),
      ],
      [
        "reduce-motion",
        (on) => {
          html.classList.toggle("reduce-motion", on);
        },
      ],
      [
        "reduce-blur",
        (on) => {
          html.classList.toggle("reduce-blur", on);
        },
      ],
      [
        "still preview",
        (on) => {
          if (on) stage.dataset.motion = "still";
          else delete stage.dataset.motion;
        },
      ],
    ];
    for (const [condition, set] of STILL) {
      await set(true);
      for (const layer of layers()) expect(layer.getAnimations(), condition).toEqual([]);
      expect(rests(), condition).toEqual(paused);
      await set(false);
    }
  });

  it("AS5 an open modal over the page pauses every layer, the window live", async () => {
    render(() => (
      <div data-page="" data-page-covered="" style={{ position: "relative", height: "240px" }}>
        <AmbientScene scene="snow" />
      </div>
    ));
    await settle();
    live();
    expect(playStates()).toEqual(new Set(["paused"]));
  });

  it("AS6 every layer covers its stage at every point of its loop, on a wide, a tall and a small stage", async () => {
    render(() => (
      <>
        {[
          [1440, 900],
          [390, 844],
          [320, 200],
        ].map(([width, height]) => (
          <div style={{ position: "relative", width: `${width}px`, height: `${height}px` }}>
            <AmbientScene scene="snow" />
          </div>
        ))}
      </>
    ));
    await settle();
    expect(layers()).toHaveLength(9);
    const missed: string[] = [];
    for (const at of [0, 0.5, 0.999]) {
      for (const layer of layers()) {
        const loop = loopOf(layer);
        loop.currentTime = Number(loop.effect?.getComputedTiming().duration ?? 0) * at;
        missed.push(...cornersMissed(layer).map((corner) => `${corner} at ${at}`));
      }
    }
    expect(missed).toEqual([]);
  });
  it("AS7 a front plane draws the near flakes only while the window is live, and the back plane the rest", async () => {
    render(() => (
      <div style={{ position: "relative", height: "240px", width: "320px" }}>
        <AmbientScene scene="snow" intensity={1} plane="back" />
        <AmbientScene scene="snow" intensity={1} plane="front" />
      </div>
    ));
    const planeOf = (name: string) => {
      const scene = document.querySelector<HTMLElement>(`[data-plane="${name}"]`);
      if (!scene) throw new Error(`no ${name} plane`);
      return scene;
    };
    const depths = (name: string) =>
      [...planeOf(name).querySelectorAll<HTMLElement>('[data-slot="ambient-scene-layer"]')].map(
        (layer) => layer.dataset.depth,
      );
    expect(depths("back")).toEqual(["far", "mid"]);
    expect(depths("front")).toEqual(["near"]);
    const front = planeOf("front");
    const opacity = () => {
      for (const fade of front.getAnimations()) fade.finish();
      return getComputedStyle(front).opacity;
    };
    expect(opacity()).toBe("0");
    const stop = startMotionWindow();
    afterTest(stop);
    expect(opacity()).toBe("1");
    expect(getComputedStyle(planeOf("back")).opacity).toBe("1");
    stop();
    expect(opacity()).toBe("0");
    const html = document.documentElement;
    afterTest(() => html.classList.remove("reduce-blur"));
    afterTest(startMotionWindow());
    html.classList.add("reduce-blur");
    expect(getComputedStyle(front).display).toBe("none");
  });
  it("AS8 the motion window live without the scene window leaves every layer paused and the front plane hidden", async () => {
    render(() => (
      <div style={{ position: "relative", height: "240px", width: "320px" }}>
        <AmbientScene scene="snow" intensity={1} plane="back" />
        <AmbientScene scene="snow" intensity={1} plane="front" />
      </div>
    ));
    await settle();
    const html = document.documentElement;
    html.dataset.motion = "live";
    afterTest(() => delete html.dataset.motion);
    await settle();
    expect(playStates()).toEqual(new Set(["paused"]));
    const front = document.querySelector<HTMLElement>('[data-plane="front"]');
    if (!front) throw new Error("no front plane");
    for (const fade of front.getAnimations()) fade.finish();
    expect(getComputedStyle(front).opacity).toBe("0");
  });
});
