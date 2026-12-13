import "../real-time-animations";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { commands } from "vitest/browser";
import {
  holdMotion,
  holdWhileAnimating,
  holdWhileScrolling,
  SCROLL_SETTLE_MS,
} from "../../src/lib/motion-hold.js";
import { useFakeTime } from "../../src/testing/index.js";

let frost: HTMLElement;
beforeEach(() => {
  frost = document.createElement("div");
  frost.className = "glass-backdrop";
  document.body.append(frost);
});
afterEach(() => frost.remove());

const moving = () => getComputedStyle(frost).transitionDuration === "0s";

function tallPage() {
  const filler = document.createElement("div");
  filler.style.height = "4000px";
  document.body.append(filler);
  return () => {
    filler.remove();
    window.scrollTo(0, 0);
  };
}

describe("holdMotion", () => {
  it("keeps the page moving until every hold is released", () => {
    const first = holdMotion();
    const second = holdMotion();
    first();
    first();
    expect(moving()).toBe(true);
    second();
    expect(moving()).toBe(false);
  });
});

describe("holdWhileScrolling", () => {
  it("holds from a wheel scroll until the page has been still for the settle time", async () => {
    useFakeTime({ toFake: ["setTimeout", "clearTimeout"] });
    const unfill = tallPage();
    const stop = holdWhileScrolling(document);
    try {
      expect(moving()).toBe(false);
      const ended = new Promise((done) =>
        document.addEventListener("scrollend", done, { once: true }),
      );
      await commands.wheel(10, 10, 600);
      await ended;
      expect(window.scrollY).toBeGreaterThan(0);
      expect(moving()).toBe(true);
      await vi.advanceTimersByTimeAsync(SCROLL_SETTLE_MS - 1);
      expect(moving()).toBe(true);
      await vi.advanceTimersByTimeAsync(1);
      expect(moving()).toBe(false);
    } finally {
      stop();
      unfill();
    }
  });

  it("lets go of the page when it stops listening mid-scroll", async () => {
    const unfill = tallPage();
    const stop = holdWhileScrolling(document);
    try {
      await commands.wheel(10, 10, 600);
      await expect.poll(moving).toBe(true);
    } finally {
      stop();
      unfill();
    }
    expect(moving()).toBe(false);
  });
});

describe("holdWhileAnimating", () => {
  it("holds as a layer lands and while its finite animation runs, never for an endless one", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = host.attachShadow({ mode: "open" });
    const stop = holdWhileAnimating(root);
    try {
      const loop = document.createElement("i");
      loop.style.animation = "spin 1s linear infinite";
      const style = document.createElement("style");
      style.textContent =
        "@keyframes spin { to { rotate: 1turn; } } @keyframes rise { from { opacity: 0; } }";
      root.append(style, loop);
      await expect.poll(() => loop.getAnimations().length).toBe(1);
      await expect.poll(moving).toBe(false);
      const panel = document.createElement("div");
      root.append(panel);
      await expect.poll(moving).toBe(true);
      panel.style.animation = "rise 200ms";
      await expect.poll(() => panel.getAnimations().length).toBe(1);
      expect(moving()).toBe(true);
      await panel.getAnimations()[0]?.finished;
      await expect.poll(moving).toBe(false);
    } finally {
      stop();
      host.remove();
    }
  });
});
