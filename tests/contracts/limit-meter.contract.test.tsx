import "../real-time-animations";
import { cleanup } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { findTarget } from "../../dev/harness/steps";
import { contrast, painted } from "../harness/contrast";
import { input } from "../harness/input";
import { mountScenario, settle } from "../harness/mount";

afterEach(async () => {
  cleanup();
  await commands.emulateMedia({ reducedMotion: "no-preference" });
});

async function mount(id: string) {
  const { scope } = await mountScenario("LimitMeter", id);
  const handle = () => {
    const found = findTarget(scope(), { role: "slider", name: "Files" });
    if (!(found instanceof HTMLElement)) throw new Error("the limit is not an HTMLElement");
    return found;
  };
  const part = (slot: string) => {
    const found = scope()
      .map((s) => s.querySelector(`[data-slot="${slot}"]`))
      .find(Boolean);
    if (!found) throw new Error(`no ${slot}`);
    return found as HTMLElement;
  };
  const scale = () =>
    part("limit-meter-track").getBoundingClientRect().width -
    handle().getBoundingClientRect().width;
  const readout = (name: "limit" | "commits") =>
    Number(part("limit-meter").parentElement?.getAttribute(`data-${name}`));
  return { handle, part, scale, readout };
}

const focusHandle = async (handle: () => HTMLElement) => {
  await userEvent.keyboard("{Tab}");
  await settle();
  expect(document.activeElement).toBe(handle());
};

describe("LimitMeter contract", () => {
  // test-change-ok the bar shows the use of the limit alone, since a limit drawn on it read as a use
  it("LM1 the bar is the use: empty at 0, filled to used over limit, full past it", async () => {
    const filled = async (id: string) => {
      const { part } = await mount(id);
      const bar = part("limit-meter-bar").getBoundingClientRect();
      const at = part("limit-meter-fill").getBoundingClientRect().right - bar.left;
      cleanup();
      return at / bar.width;
    };
    expect(await filled("nothing-used")).toBeCloseTo(0, 2);
    expect(await filled("under-limit")).toBeCloseTo(35 / 60, 2);
    expect(await filled("over-limit")).toBeCloseTo(1, 2);
  });

  it("LM2 the limit is a slider named by label, ranged step to max, worded by format", async () => {
    const { handle } = await mount("under-limit");
    expect(handle().getAttribute("aria-orientation")).toBe("horizontal");
    expect(handle().getAttribute("aria-valuemin")).toBe("5");
    expect(handle().getAttribute("aria-valuemax")).toBe("100");
    expect(handle().getAttribute("aria-valuenow")).toBe("60");
    expect(handle().getAttribute("aria-valuetext")).toBe("60 GB");
  });

  it("LM3 arrow keys move the limit by step and commit on release", async () => {
    const { handle, readout } = await mount("keyboard-step");
    await focusHandle(handle);
    await userEvent.keyboard("{ArrowUp>}");
    await settle();
    expect(handle().getAttribute("aria-valuenow")).toBe("65");
    expect(readout("commits")).toBe(0);
    await userEvent.keyboard("{/ArrowUp}");
    await settle();
    expect([readout("limit"), readout("commits")]).toEqual([65, 1]);
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await settle();
    expect([readout("limit"), readout("commits")]).toEqual([55, 3]);
  });

  it("LM4 Escape during a key edit restores the limit and commits nothing", async () => {
    const { handle, readout } = await mount("escape-revert");
    await focusHandle(handle);
    await userEvent.keyboard("{ArrowUp>}");
    await settle();
    expect(handle().getAttribute("aria-valuenow")).toBe("65");
    await userEvent.keyboard("{Escape}");
    await userEvent.keyboard("{/ArrowUp}");
    await settle();
    expect(handle().getAttribute("aria-valuenow")).toBe("60");
    expect([readout("limit"), readout("commits")]).toEqual([60, 0]);
  });

  it("LM5 a drag moves the handle with the pointer and commits once at release", async () => {
    const { handle, scale, readout } = await mount("under-limit");
    await input.drag(handle(), { x: scale() * 0.2, y: 0 }, 16);
    await settle();
    expect(readout("commits")).toBe(1);
    expect(readout("limit")).toBe(80);
    expect(handle().getAttribute("aria-valuenow")).toBe("80");
  });

  it("LM6 Escape during a drag reverts and the release commits nothing", async () => {
    const { handle, readout } = await mount("under-limit");
    const box = handle().getBoundingClientRect();
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await commands.mouse("move", x, y);
    await commands.mouse("down", x, y);
    await commands.mouse("move", x + 40, y);
    await settle();
    expect(Number(handle().getAttribute("aria-valuenow"))).toBeGreaterThan(60);
    await userEvent.keyboard("{Escape}");
    await commands.mouse("move", x + 60, y);
    await commands.mouse("up", x + 60, y);
    await settle();
    expect(handle().getAttribute("aria-valuenow")).toBe("60");
    expect([readout("limit"), readout("commits")]).toEqual([60, 0]);
  });

  it("LM7 the meter is over exactly when used passes the limit", async () => {
    const under = await mount("under-limit");
    expect(under.part("limit-meter").getAttribute("data-state")).toBe("under");
    cleanup();
    const over = await mount("over-limit");
    expect(over.part("limit-meter").getAttribute("data-state")).toBe("over");
    await focusHandle(over.handle);
    await userEvent.keyboard("{End}");
    await settle();
    expect(over.part("limit-meter").getAttribute("data-state")).toBe("under");
  });

  it("LM8 the limit stays within step and max", async () => {
    const { handle } = await mount("keyboard-step");
    await focusHandle(handle);
    await userEvent.keyboard("{End}{ArrowUp}");
    await settle();
    expect(handle().getAttribute("aria-valuenow")).toBe("100");
    await userEvent.keyboard("{Home}{ArrowDown}");
    await settle();
    expect(handle().getAttribute("aria-valuenow")).toBe("5");
  });

  // test-change-ok the bar shows the saved limit and steps to it; only the handle moves under a hand
  it("LM9 the handle glides on the morph token, and stands still under reduced motion", async () => {
    const { part } = await mount("under-limit");
    const glide = () => getComputedStyle(part("limit-meter-limit")).transitionDuration;
    expect(glide()).not.toBe("0s");
    await commands.emulateMedia({ reducedMotion: "reduce" });
    await settle();
    expect(glide()).toBe("0s");
  });

  it("LM22 the bar keeps to the saved limit while a key is down, and moves at its release", async () => {
    const { handle, part } = await mount("keyboard-step");
    const filled = () => part("limit-meter-fill").getBoundingClientRect().right;
    const before = filled();
    await focusHandle(handle);
    await userEvent.keyboard("{ArrowUp>}");
    await settle();
    expect(filled()).toBe(before);
    await userEvent.keyboard("{/ArrowUp}");
    await settle();
    expect(filled()).toBeLessThan(before);
  });

  it("LM10 tabbing onto the limit shows the focus ring, a pointer press does not", async () => {
    const { handle, part } = await mount("keyboard-step");
    const ringed = () => part("limit-meter-grip").hasAttribute("data-ring");
    expect(ringed()).toBe(false);
    await focusHandle(handle);
    expect(ringed()).toBe(true);
    await userEvent.keyboard("{Tab}");
    await settle();
    expect(ringed()).toBe(false);
    cleanup();
    const pointer = await mount("keyboard-step");
    await input.press(pointer.handle());
    await settle();
    expect(document.activeElement).toBe(pointer.handle());
    expect(pointer.part("limit-meter-grip").hasAttribute("data-ring")).toBe(false);
  });

  it("LM11 a busy meter shows it and takes no edit", async () => {
    const { handle, part, readout } = await mount("busy");
    expect(handle().getAttribute("aria-busy")).toBe("true");
    expect(part("limit-meter-grip").querySelector('[role="status"]')).not.toBeNull();
    await focusHandle(handle);
    await userEvent.keyboard("{ArrowUp>}");
    await settle();
    expect(handle().getAttribute("aria-valuenow")).toBe("60");
    await userEvent.keyboard("{/ArrowUp}");
    await settle();
    expect([readout("limit"), readout("commits")]).toEqual([60, 0]);
    await input.drag(handle(), { x: 60, y: 0 }, 16);
    await settle();
    expect(handle().getAttribute("aria-valuenow")).toBe("60");
    expect([readout("limit"), readout("commits")]).toEqual([60, 0]);
  });

  it("LM12 the handle is at least a 44px target and the row reads used, then the limit", async () => {
    const { handle, part } = await mount("under-limit");
    const box = handle().getBoundingClientRect();
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
    expect(part("limit-meter-value").textContent).toBe("35 GB / 60 GB");
  });

  it("LM13 the grip reads as sliding sideways", async () => {
    const { part } = await mount("under-limit");
    const grip = part("limit-meter-grip");
    const box = grip.getBoundingClientRect();
    expect(box.width).toBeGreaterThan(box.height * 1.3);
    const arrows = getComputedStyle(grip).backgroundImage.match(/conic-gradient/g) ?? [];
    expect(arrows).toHaveLength(2);
  });

  // test-change-ok the slider has a line of its own, named at both ends
  it("LM18 the slider's line stands between its name and the word for its end", async () => {
    const { handle, part } = await mount("under-limit");
    const named = part("limit-meter-limit-label");
    expect(named.textContent).toBe("Limit");
    expect(handle().getAttribute("aria-describedby")).toBe(named.id);
    const track = part("limit-meter-track").getBoundingClientRect();
    const line = getComputedStyle(part("limit-meter-track"), "::before");
    const left = track.left + Number.parseFloat(line.left);
    const right = track.right - Number.parseFloat(line.right);
    expect(left).toBeGreaterThan(named.getBoundingClientRect().right);
    const end = getComputedStyle(part("limit-meter"), "::after");
    expect(end.content).toBe('"Max"');
    const root = part("limit-meter").getBoundingClientRect();
    expect(root.right - right).toBeGreaterThan(Number.parseFloat(end.width));
    expect(root.right - right).toBeLessThan(60);
  });

  it("LM20 a pen edits as a mouse does: a press on the track and a drag, each called once at release", async () => {
    const { handle, part, scale, readout } = await mount("under-limit");
    const track = part("limit-meter-track").getBoundingClientRect();
    const y = track.y + track.height / 2;
    const at = (limit: number) =>
      track.x + handle().getBoundingClientRect().width / 2 + (scale() * limit) / 100;
    await commands.pen("down", at(30), y);
    await settle();
    expect(handle().getAttribute("aria-valuenow")).toBe("30");
    expect(readout("commits")).toBe(0);
    await commands.pen("up", at(30), y);
    await settle();
    expect([readout("limit"), readout("commits")]).toEqual([30, 1]);

    await commands.pen("down", at(30), y);
    await commands.pen("move", at(31), y);
    await commands.pen("move", at(75), y);
    await settle();
    expect(handle().getAttribute("aria-valuenow")).toBe("75");
    await commands.pen("up", at(75), y);
    await settle();
    expect([readout("limit"), readout("commits")]).toEqual([75, 2]);
  });

  // test-change-ok the handle no longer crosses the use, so it is held clear of it
  for (const theme of ["light", "dark"])
    it(`LM19 the limit cannot be read as the use, ${theme}`, async () => {
      document.documentElement.classList.toggle("dark", theme === "dark");
      for (const id of ["nothing-used", "under-limit", "almost-full", "over-limit"]) {
        const { part } = await mount(id);
        const grip = part("limit-meter-grip");
        const bar = part("limit-meter-bar").getBoundingClientRect();
        expect(grip.getBoundingClientRect().top, id).toBeGreaterThan(bar.bottom);
        const page = painted(getComputedStyle(document.body).backgroundColor);
        const drawn = painted(getComputedStyle(grip).backgroundColor);
        expect(contrast(page, drawn), id).toBeGreaterThanOrEqual(3);
        cleanup();
      }
    });

  it("LM21 the state's word stands by the label and tones the bar", async () => {
    const { part } = await mount("almost-full");
    const root = part("limit-meter");
    expect(root.textContent).toContain("Almost full");
    const fill = () => getComputedStyle(part("limit-meter-fill")).backgroundColor;
    const almost = fill();
    cleanup();
    const under = await mount("under-limit");
    expect(under.part("limit-meter").textContent).not.toContain("full");
    expect(getComputedStyle(under.part("limit-meter-fill")).backgroundColor).not.toBe(almost);
  });
});
