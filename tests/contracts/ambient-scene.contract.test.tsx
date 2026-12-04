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

const flakes = () => [
  ...document.querySelectorAll<HTMLElement>('[data-slot="ambient-scene-flake"]'),
];
const loopOf = (flake: HTMLElement) => {
  const [loop, ...more] = flake.getAnimations();
  if (!loop || more.length) throw new Error(`a flake runs ${more.length + (loop ? 1 : 0)} loops`);
  return loop;
};
const playStates = () => new Set(flakes().map((flake) => loopOf(flake).playState));
/** How far down its column a flake sits, 0 at the top and 1 at the bottom. */
const fallOf = (flake: HTMLElement) =>
  new DOMMatrixReadOnly(getComputedStyle(flake).transform).m42 / flake.offsetHeight;
const falls = () => flakes().map(fallOf);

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

describe("AmbientScene contract", () => {
  it("AS1 outside the motion window every flake holds one paused transform loop, spread over the layer", async () => {
    await mountScenario("AmbientScene", "behind-a-widget");
    expect(flakes().length).toBeGreaterThan(0);
    for (const flake of flakes()) {
      const loop = loopOf(flake);
      expect(loop.playState).toBe("paused");
      expect(loop.effect?.getComputedTiming().iterations).toBe(Infinity);
      const frames = loop.effect instanceof KeyframeEffect ? loop.effect.getKeyframes() : [];
      const animated = frames.flatMap((f) => Object.keys(f).filter((k) => !ANIMATED_KEYS.has(k)));
      expect(new Set(animated)).toEqual(new Set(["transform"]));
      const keyframes = keyframesNamed(loop instanceof CSSAnimation ? loop.animationName : "");
      expect(keyframes?.cssText ?? "").toMatch(/^@keyframes /);
      expect(keyframes?.cssText).not.toContain("var(");
    }
    const spread = falls();
    expect(Math.min(...spread)).toBeLessThan(0.2);
    expect(Math.max(...spread)).toBeGreaterThan(0.8);
  });

  it("AS2 while the motion window is live every flake falls", async () => {
    await mountScenario("AmbientScene", "behind-a-widget");
    live();
    expect(playStates()).toEqual(new Set(["running"]));
  });

  it("AS3 when the window ends every flake pauses where it fell and stays", async () => {
    await mountScenario("AmbientScene", "behind-a-widget");
    const atRest = falls();
    const stop = startMotionWindow();
    afterTest(stop);
    for (const flake of flakes()) {
      const loop = loopOf(flake);
      loop.currentTime = Number(loop.currentTime ?? 0) + 2_500;
    }
    const fell = falls();
    stop();
    await settle();
    expect(playStates()).toEqual(new Set(["paused"]));
    const held = falls();
    held.forEach((at, i) => {
      expect(Math.abs(at - (fell[i] ?? 0)), `flake ${i}`).toBeLessThan(0.02);
      expect(Math.abs(at - (atRest[i] ?? 0)), `flake ${i}`).toBeGreaterThan(0.05);
    });
    await settle();
    expect(falls()).toEqual(held);
  });

  it("AS4 under reduced motion, reduce-motion, reduce-blur or a still preview no flake animates and each rests where the paused loop holds it", async () => {
    await mountScenario("AmbientScene", "behind-a-widget");
    const paused = falls();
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
      for (const flake of flakes()) expect(flake.getAnimations(), condition).toEqual([]);
      falls().forEach((at, i) => {
        expect(Math.abs(at - (paused[i] ?? 0)), `${condition} flake ${i}`).toBeLessThan(0.002);
      });
      await set(false);
    }
  });

  it("AS5 an open modal over the page pauses every flake, the window live", async () => {
    render(() => (
      <div data-page="" data-covered="" style={{ position: "relative", height: "240px" }}>
        <AmbientScene scene="snow" />
      </div>
    ));
    await settle();
    live();
    expect(playStates()).toEqual(new Set(["paused"]));
  });
});
