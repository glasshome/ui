import { cleanup } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { findTarget } from "../../dev/harness/steps";
import { input } from "../harness/input";
import { mountScenario, settle } from "../harness/mount";

afterEach(async () => {
  cleanup();
  await commands.emulateMedia({ reducedMotion: "no-preference" });
});

const DOCK = { role: "button", name: "Dock" };

async function mount(id: string) {
  const { scope } = await mountScenario("DashboardPreview", id);
  const dock = () => findTarget(scope(), DOCK) as HTMLElement;
  const part = (slot: string) => {
    const found = scope()
      .map((s) => s.querySelector<HTMLElement>(`[data-slot="${slot}"]`))
      .find(Boolean);
    if (!found) throw new Error(`no ${slot}`);
    return found;
  };
  const copy = () => part("dashboard-preview").parentElement as HTMLElement;
  const read = (name: "edge" | "dock" | "token") => copy().getAttribute(`data-${name}`);
  const animations = () =>
    [
      ...copy().querySelectorAll(
        '[data-slot="dashboard-preview-tile"], [data-slot="dashboard-preview-marker"]',
      ),
    ].flatMap((el) => el.getAnimations());
  return { scope, dock, part, read, animations };
}

describe("DashboardPreview contract", () => {
  it("DP1 a tap on the dock changes its style and moves no edge", async () => {
    const { dock, read } = await mount("dock-tap");
    await input.press(dock());
    await settle();
    expect([read("dock"), read("edge")]).toEqual(["fixed", "bottom"]);
  });

  it("DP2 a drag released past the left third moves the dock to the left edge", async () => {
    const { dock, part, read } = await mount("dock-drag");
    const frame = part("dashboard-preview").getBoundingClientRect();
    const box = dock().getBoundingClientRect();
    const x = frame.left + frame.width * 0.2 - (box.left + box.width / 2);
    await input.drag(dock(), { x, y: -frame.height / 3 }, 16);
    await settle();
    expect([read("edge"), read("dock")]).toEqual(["left", "floating"]);
  });

  it("DP3 arrow keys move the focused dock and Enter changes its style", async () => {
    const { dock, read } = await mount("dock-keys");
    await userEvent.keyboard("{Tab}");
    expect(document.activeElement).toBe(dock());
    await userEvent.keyboard("{ArrowLeft}");
    expect(read("edge")).toBe("left");
    await userEvent.keyboard("{ArrowRight}");
    expect(read("edge")).toBe("right");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await settle();
    expect([read("edge"), read("dock")]).toEqual(["bottom", "fixed"]);
    expect(document.activeElement).toBe(dock());
  });

  it("DP4 the chip speaks in one status region that stays mounted", async () => {
    const { dock, scope } = await mount("dock-tap");
    const region = findTarget(scope(), { role: "status" });
    expect(region.textContent).toBe("");
    await input.press(dock());
    await settle();
    expect(findTarget(scope(), { role: "status" })).toBe(region);
    expect(region.textContent).toBe("Fixed");
    await input.press(dock());
    await settle();
    expect(region.textContent).toBe("Hidden");
  });

  it("DP5 a dock with no handler is hidden from assistive tech and takes no focus", async () => {
    const { part } = await mount("still");
    const dock = part("dashboard-preview-dock");
    expect(dock.getAttribute("aria-hidden")).toBe("true");
    expect(dock.hasAttribute("tabindex")).toBe(false);
  });

  it("DP6 a token change plays a transform on each box and an opacity on the marker, mount nothing", async () => {
    const { scope, animations } = await mount("replay");
    expect(animations()).toEqual([]);
    await input.press(findTarget(scope(), { role: "button", name: "Replay" }));
    const running = animations();
    expect(running).toHaveLength(7);
    const animated = running.map((a) => {
      const frames = (a.effect as KeyframeEffect).getKeyframes();
      return Object.keys(frames[0] ?? {}).filter(
        (k) => !["offset", "easing", "composite", "computedOffset"].includes(k),
      );
    });
    expect(animated.slice(0, 6).every((props) => props.join() === "transform")).toBe(true);
    expect(animated[6]).toEqual(["opacity"]);
  });

  it("DP7 a still copy has no animation, and reduced motion plays nothing", async () => {
    const still = await mount("still");
    expect(still.part("dashboard-preview").getAnimations({ subtree: true })).toEqual([]);
    cleanup();
    await commands.emulateMedia({ reducedMotion: "reduce" });
    const { scope, animations } = await mount("replay");
    await input.press(findTarget(scope(), { role: "button", name: "Replay" }));
    expect(animations()).toEqual([]);
  });
});
