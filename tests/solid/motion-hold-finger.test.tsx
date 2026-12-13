import "../real-time-animations";
import { describe, expect, it, vi } from "vitest";
import { commands } from "vitest/browser";
import { FINGER_STILL_MS, holdWhileScrolling } from "../../src/lib/motion-hold.js";
import { useFakeTime } from "../../src/testing/index.js";

declare module "vitest/browser" {
  interface BrowserCommands {
    touch(action: "down" | "up" | "cancel", x: number, y: number): Promise<void>;
  }
}

describe("holdWhileScrolling under a finger", () => {
  it("lets go once the page has been still under a finger whose touchend never reaches window", async () => {
    useFakeTime({ toFake: ["setTimeout", "clearTimeout"] });
    const frost = document.createElement("div");
    frost.className = "glass-backdrop";
    const filler = document.createElement("div");
    filler.style.height = "4000px";
    const touched = document.createElement("div");
    touched.style.cssText = "position: fixed; left: 0; top: 0; width: 100px; height: 100px;";
    document.body.append(frost, filler, touched);
    const moving = () => getComputedStyle(frost).transitionDuration === "0s";
    const stop = holdWhileScrolling(document);
    try {
      await commands.touch("down", 50, 50);
      const ended = new Promise((done) =>
        document.addEventListener("scrollend", done, { once: true }),
      );
      window.scrollTo(0, 600);
      await ended;
      expect(moving()).toBe(true);
      touched.remove();
      await commands.touch("up", 50, 50);
      await vi.advanceTimersByTimeAsync(FINGER_STILL_MS);
      expect(moving()).toBe(false);
    } finally {
      stop();
      for (const el of [frost, filler, touched]) el.remove();
      window.scrollTo(0, 0);
    }
  });
});
