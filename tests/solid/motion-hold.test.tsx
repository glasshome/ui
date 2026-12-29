import "../real-time-animations";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { commands } from "vitest/browser";
import {
  holdFromMark,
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

  it("leaves the page alone while a modal covers it", async () => {
    const unfill = tallPage();
    const root = document.createElement("div");
    root.dataset.page = "";
    root.dataset.pageCovered = "";
    document.body.append(root);
    const stop = holdWhileScrolling(document);
    try {
      const ended = new Promise((done) =>
        document.addEventListener("scrollend", done, { once: true }),
      );
      await commands.wheel(10, 10, 600);
      await ended;
      expect(window.scrollY).toBeGreaterThan(0);
      expect(moving()).toBe(false);
    } finally {
      stop();
      root.remove();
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
  it("holds while a finite animation runs and until it settles, never for an endless one", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = host.attachShadow({ mode: "open" });
    const stop = holdWhileAnimating(root);
    try {
      const style = document.createElement("style");
      style.textContent =
        "@keyframes spin { to { rotate: 1turn; } } @keyframes rise { from { opacity: 0; } }";
      const loop = document.createElement("i");
      loop.style.animation = "spin 1s linear infinite";
      root.append(style, loop);
      await expect.poll(() => loop.getAnimations().length).toBe(1);
      expect(moving()).toBe(false);
      const panel = document.createElement("div");
      panel.style.animation = "rise 200ms";
      root.append(panel);
      await expect.poll(moving).toBe(true);
      await panel.getAnimations()[0]?.finished;
      expect(moving()).toBe(true);
      await expect.poll(moving).toBe(false);
    } finally {
      stop();
      host.remove();
    }
  });

  it("never holds for a control's transition inside the root", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = host.attachShadow({ mode: "open" });
    const stop = holdWhileAnimating(root);
    try {
      const row = document.createElement("button");
      row.style.transition = "scale 300ms";
      root.append(row);
      await expect.poll(() => getComputedStyle(row).transitionDuration).toBe("0.3s");
      row.style.scale = "0.96";
      await expect.poll(() => row.getAnimations().length).toBe(1);
      expect(moving()).toBe(false);
      await row.getAnimations()[0]?.finished;
      expect(moving()).toBe(false);
    } finally {
      stop();
      host.remove();
    }
  });
});

describe("holdFromMark", () => {
  it("holds from the mark until the next root's animation takes over, then lets go with it", async () => {
    const tile = document.createElement("div");
    const flood = document.createElement("span");
    tile.append(flood);
    const overlay = document.createElement("div");
    document.body.append(tile, overlay);
    const sheet = overlay.attachShadow({ mode: "open" });
    const stops = [holdWhileAnimating(sheet), holdFromMark(tile, "data-fired", sheet)];
    try {
      flood.setAttribute("data-fired", "");
      await expect.poll(moving).toBe(true);
      const style = document.createElement("style");
      style.textContent = "@keyframes rise { from { opacity: 0; } }";
      const panel = document.createElement("div");
      panel.style.animation = "rise 600ms";
      sheet.append(style, panel);
      await expect.poll(() => panel.getAnimations().length).toBe(1);
      await panel.getAnimations()[0]?.finished;
      expect(moving()).toBe(true);
      await expect.poll(moving).toBe(false);
    } finally {
      for (const stop of stops) stop();
      tile.remove();
      overlay.remove();
    }
  });

  it("lets go when no animation follows the mark", async () => {
    const tile = document.createElement("div");
    document.body.append(tile);
    const stop = holdFromMark(tile, "data-fired", document.createElement("div"));
    try {
      tile.setAttribute("data-fired", "");
      await expect.poll(moving).toBe(true);
      await expect.poll(moving).toBe(false);
    } finally {
      stop();
      tile.remove();
    }
  });
});
