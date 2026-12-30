import { cleanup } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { MOTION_EXIT_MS } from "../../src/lib/motion-classes";
import { settle } from "../harness/mount";
import { askingSheet, MOTIONS } from "./bottom-sheet-answer-parts";

afterEach(cleanup);

const PAST = 240;
const SHORT = 60;
const A_MOMENT = 60;

// Each exit is paused before it is looked at: settle waits a running one out.

describe.each(MOTIONS)("a sheet dragged shut asks its owner, motion %s", (motion) => {
  it("B13 refused, the sheet comes back to its open place and can be dragged again", async () => {
    const sheet = await askingSheet("mouse", motion);
    for (const times of [1, 2]) {
      await sheet.hold(PAST);
      expect(sheet.below()).toBe(PAST);
      await sheet.release(PAST);
      expect(sheet.asked).toHaveLength(times);
      await sheet.pass(MOTION_EXIT_MS.sheet);
      await settle();
      await sheet.pass(MOTION_EXIT_MS.sheet);
      await settle();
      expect(sheet.state()).toBe("open");
      expect(sheet.below()).toBe(0);
    }
  });

  it("B14 accepted a moment later, the sheet waits where it was let go and leaves from there", async () => {
    const sheet = await askingSheet("mouse", motion);
    await sheet.hold(PAST);
    await sheet.release(PAST);
    await sheet.pass(A_MOMENT);
    await settle();
    expect(sheet.below()).toBe(PAST);
    sheet.answer();
    expect(sheet.state()).toBe("closing");
    expect(sheet.leaves()).toEqual(
      motion === "reduce" ? { from: sheet.height, to: "off" } : { from: PAST, to: "off" },
    );
    const leave = sheet.move();
    leave?.pause();
    await settle();
    expect(sheet.present()).toBe(true);
    expect(sheet.state()).toBe("closing");
    leave?.play();
    await sheet.pass(MOTION_EXIT_MS.sheet);
    await settle();
    expect(sheet.present()).toBe(false);
  });

  it("B16 closed by its owner while it is still held, the sheet leaves and the release changes nothing", async () => {
    const sheet = await askingSheet("mouse", motion);
    await sheet.hold(SHORT);
    sheet.answer();
    expect(sheet.state()).toBe("closing");
    const leave = sheet.move();
    leave?.pause();
    await sheet.release(SHORT);
    expect(sheet.present()).toBe(true);
    expect(sheet.state()).toBe("closing");
    leave?.play();
    expect(sheet.asked).toEqual([]);
    await sheet.pass(MOTION_EXIT_MS.sheet);
    await settle();
    expect(sheet.present()).toBe(false);
  });
});

describe("a sheet on its way back", () => {
  it("B15 accepted then, it turns round where it stands and leaves", async () => {
    const sheet = await askingSheet("mouse", "no-preference");
    await sheet.hold(PAST);
    await sheet.release(PAST);
    await sheet.pass(MOTION_EXIT_MS.sheet / 2);
    expect(sheet.state()).toBe("snapping");
    const back = sheet.move();
    if (!back) throw new Error("the sheet is not on its way back");
    back.pause();
    back.currentTime = 100;
    const turn = sheet.below();
    expect(turn).toBeGreaterThan(0);
    expect(turn).toBeLessThan(PAST);
    sheet.answer();
    expect(sheet.state()).toBe("closing");
    expect(sheet.leaves()).toEqual({ from: turn, to: "off" });
    const leave = sheet.move();
    leave?.pause();
    await settle();
    expect(sheet.present()).toBe(true);
    expect(sheet.state()).toBe("closing");
    leave?.play();
    await sheet.pass(MOTION_EXIT_MS.sheet);
    await settle();
    expect(sheet.present()).toBe(false);
  });
});
