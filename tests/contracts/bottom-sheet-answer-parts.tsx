import { render } from "@solidjs/testing-library";
import { createSignal, flush } from "solid-js";
import { vi } from "vitest";
import { commands } from "vitest/browser";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetPortal,
} from "../../src/solid/bottom-sheet/index.js";
import { MOTION_EXIT_MS } from "../../src/lib/motion-classes";
import { useFakeTime } from "../../src/testing";
import { settle } from "../harness/mount";

export const MOTIONS = ["no-preference", "reduce"] as const;
export type Motion = (typeof MOTIONS)[number];

type Pointer = "mouse" | "touch";

/** An open sheet whose owner hears every close and answers it itself. */
export async function askingSheet(pointer: Pointer, motion: Motion) {
  await commands.emulateMedia({ reducedMotion: motion });
  useFakeTime({ toFake: ["setTimeout", "clearTimeout"] });
  const [open, setOpen] = createSignal(true);
  const asked: boolean[] = [];
  render(() => (
    <BottomSheet open={open()} onOpenChange={(next) => asked.push(next)}>
      <BottomSheetPortal>
        <BottomSheetContent aria-label="Sheet">
          <p style={{ height: "300px" }}>Something to read.</p>
        </BottomSheetContent>
      </BottomSheetPortal>
    </BottomSheet>
  ));
  const pass = async (ms: number) => {
    await vi.advanceTimersByTimeAsync(ms);
    flush();
  };
  await settle();
  await pass(MOTION_EXIT_MS.sheet);
  await settle();

  const find = () => document.querySelector<HTMLElement>('[role="dialog"]');
  const sheet = find();
  if (!sheet) throw new Error("no sheet");
  const rest = sheet.getBoundingClientRect().top;
  const send = (action: "down" | "move" | "up", y: number) =>
    pointer === "mouse"
      ? commands.mouse(action, innerWidth / 2, rest + y)
      : commands.touch(action, innerWidth / 2, rest + y);
  const below = () => Math.round(sheet.getBoundingClientRect().top - rest);
  const move = () => sheet.getAnimations().find((a) => a instanceof CSSTransition);

  return {
    asked,
    present: () => find() !== null,
    state: () => sheet.getAttribute("data-state"),
    /** How far below its open place the sheet stands. */
    below,
    height: sheet.offsetHeight,
    pass,
    answer: () => {
      setOpen(false);
      flush();
    },
    hold: async (y: number) => {
      await send("down", 40);
      for (let step = 1; step <= 5; step++) await send("move", 40 + (y * step) / 5);
      await settle();
    },
    release: async (y: number) => {
      await send("up", 40 + y);
      await settle();
    },
    move,
    /** Where the sheet sets out from, and whether it goes off the screen or back to its place. */
    leaves: () => {
      const effect = move()?.effect;
      const frames = effect instanceof KeyframeEffect ? effect.getKeyframes() : [];
      const at = (index: number) => String(frames.at(index)?.transform);
      return frames.length
        ? {
            from: Math.round(new DOMMatrix(at(0)).m42),
            to: at(-1).includes("100%") ? "off" : "back",
          }
        : { from: below(), to: below() === sheet.offsetHeight ? "off" : "back" };
    },
  };
}
