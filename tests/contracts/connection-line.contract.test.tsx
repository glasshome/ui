import "../real-time-animations";
import { cleanup } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { commands } from "vitest/browser";
import { findAll, findTarget } from "../../dev/harness/steps";
import { input } from "../harness/input";
import { focusedElement, mountScenario } from "../harness/mount";

afterEach(async () => {
  cleanup();
  await commands.emulateMedia({ reducedMotion: "no-preference" });
});

const NAME = "Connection to Home Assistant";
const glint = (root: Element) => root.querySelector('[data-slot="connection-line-glint"]');
const rootOf = (scope: () => ParentNode[]) => findTarget(scope(), { role: "button", name: NAME });

describe("ConnectionLine contract", () => {
  it("CL1 each state sets data-state and the accessible name", async () => {
    for (const state of ["connected", "connecting", "broken"] as const) {
      const { scope } = await mountScenario("ConnectionLine", state);
      const line = rootOf(scope);
      expect(line.getAttribute("data-slot")).toBe("connection-line");
      expect(line.getAttribute("data-state")).toBe(state);
      cleanup();
    }
  });

  it("CL2 a press reports once and the line keeps focus", async () => {
    const { scope } = await mountScenario("ConnectionLine", "connected");
    const line = rootOf(scope);
    await input.press(line);
    expect(line.parentElement?.getAttribute("data-presses")).toBe("1");
    expect(focusedElement()).toBe(line);
  });

  it("CL3 without onPress it is one named image, not a button", async () => {
    const { scope } = await mountScenario("ConnectionLine", "display-only");
    expect(findAll(scope(), { role: "button" })).toHaveLength(0);
    const line = findTarget(scope(), { role: "img", name: NAME });
    expect(line.getAttribute("data-state")).toBe("connected");
  });

  it("CL4 connected runs one pass of the glint and then draws nothing, connecting loops it faster", async () => {
    const glintIn = async (state: "connected" | "connecting") => {
      const started: Animation[] = [];
      const start = Promise.withResolvers<void>();
      const note = (e: Event) => {
        const el = e.target as Element;
        if (!el.matches('[data-slot="connection-line-glint"]')) return;
        started.push(...el.getAnimations());
        start.resolve();
      };
      document.addEventListener("animationstart", note);
      const { scope } = await mountScenario("ConnectionLine", state);
      // The mount waits for no endless animation, whose start can land a frame after it.
      await start.promise;
      document.removeEventListener("animationstart", note);
      expect(started, state).toHaveLength(1);
      const animation = started[0] as Animation;
      const effect = animation.effect as KeyframeEffect;
      const props = new Set(effect.getKeyframes().flatMap((k) => Object.keys(k)));
      for (const key of ["offset", "computedOffset", "easing", "composite"]) props.delete(key);
      expect([...props]).toEqual(["transform"]);
      const { iterations, duration } = effect.getComputedTiming();
      return { animation, line: rootOf(scope), iterations, duration: Number(duration) };
    };

    const connected = await glintIn("connected");
    expect(connected.iterations).toBe(1);
    await connected.animation.finished;
    const el = glint(connected.line) as Element;
    expect(el.getAnimations()).toHaveLength(0);
    const wire = connected.line.querySelector('[data-slot="connection-line-wire"]') as Element;
    expect(el.getBoundingClientRect().right).toBeLessThanOrEqual(
      wire.getBoundingClientRect().left + 0.5,
    );
    cleanup();

    const connecting = await glintIn("connecting");
    expect(connecting.iterations).toBe(Infinity);
    expect(connecting.animation.playState).toBe("running");
    expect(connecting.duration).toBeLessThan(connected.duration);
  });

  it("CL5 broken has no glint", async () => {
    const { scope } = await mountScenario("ConnectionLine", "broken");
    const el = glint(rootOf(scope));
    expect(el === null || getComputedStyle(el).display === "none").toBe(true);
    expect(el?.getAnimations() ?? []).toHaveLength(0);
  });

  it("CL6 reduced motion stops the glint", async () => {
    await commands.emulateMedia({ reducedMotion: "reduce" });
    const { scope } = await mountScenario("ConnectionLine", "connected");
    const el = glint(rootOf(scope)) as Element;
    expect(el.getAnimations()).toHaveLength(0);
  });

  it("CL7 both end labels describe the line and no title attribute exists", async () => {
    for (const id of ["connected", "display-only"]) {
      const { scope } = await mountScenario("ConnectionLine", id);
      const line =
        id === "connected" ? rootOf(scope) : findTarget(scope(), { role: "img", name: NAME });
      const description = line.ownerDocument.getElementById(
        line.getAttribute("aria-describedby") ?? "",
      );
      expect(description?.textContent, id).toBe("GlassHome, Home Assistant");
      expect(line.querySelectorAll("[title]"), id).toHaveLength(0);
      expect(line.hasAttribute("title"), id).toBe(false);
      cleanup();
    }
  });

  it("CL8 the halves transition scale and background colour, so the broken pull-back glides", async () => {
    const { scope } = await mountScenario("ConnectionLine", "broken");
    const half = rootOf(scope).querySelector('[data-slot="connection-line-half"]') as Element;
    const properties = getComputedStyle(half)
      .transitionProperty.split(",")
      .map((p) => p.trim());
    expect(properties).toContain("scale");
    expect(properties).toContain("background-color");
    expect(getComputedStyle(half).scale).not.toBe("none");
  });

  it("CL9 a whole line has no nick where its halves meet", async () => {
    for (const state of ["connected", "connecting"] as const) {
      const { scope } = await mountScenario("ConnectionLine", state);
      const [left, right] = [
        ...rootOf(scope).querySelectorAll('[data-slot="connection-line-half"]'),
      ].map((half) => getComputedStyle(half));
      expect([left?.borderTopRightRadius, left?.borderBottomRightRadius], state).toEqual([
        "0px",
        "0px",
      ]);
      expect([right?.borderTopLeftRadius, right?.borderBottomLeftRadius], state).toEqual([
        "0px",
        "0px",
      ]);
      cleanup();
    }
  });
});
