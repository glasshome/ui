import { cleanup } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { MOTION_EXIT_MS } from "../../src/lib/motion-classes";
import { settle } from "../harness/mount";
import { askingSheet, MOTIONS } from "./bottom-sheet-answer-parts";

afterEach(cleanup);

const PAST = 240;

describe.each(MOTIONS)("a sheet dragged shut by a finger, motion %s", (motion) => {
  it("B17 comes back when its owner refuses, and leaves when it accepts a moment later", async () => {
    const sheet = await askingSheet("touch", motion);
    await sheet.hold(PAST);
    await sheet.release(PAST);
    expect(sheet.asked).toEqual([false]);
    await sheet.pass(MOTION_EXIT_MS.sheet);
    await settle();
    await sheet.pass(MOTION_EXIT_MS.sheet);
    await settle();
    expect(sheet.state()).toBe("open");
    expect(sheet.below()).toBe(0);

    await sheet.hold(PAST);
    await sheet.release(PAST);
    expect(sheet.asked).toEqual([false, false]);
    expect(sheet.below()).toBe(PAST);
    sheet.answer();
    expect(sheet.state()).toBe("closing");
    await sheet.pass(MOTION_EXIT_MS.sheet);
    await settle();
    expect(sheet.present()).toBe(false);
  });
});
