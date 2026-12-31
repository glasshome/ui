import { cleanup, render, screen } from "@solidjs/testing-library";
import { afterEach, describe, expect, it, onTestFinished } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { findTarget } from "../../dev/harness/steps";
import { DockedPanel, DockedPanelBody } from "../../src/solid";
import { contrast, painted } from "../harness/contrast";
import { mountScenario, settle } from "../harness/mount";
import { pixels } from "../harness/pixels";
import { press } from "../press.js";
import { setViewportWidth } from "../viewport.js";

type Rgb = [number, number, number];

afterEach(async () => {
  cleanup();
  document.documentElement.classList.remove("dark");
  await commands.emulateMedia({ reducedMotion: "no-preference" });
});

const html = (el: Element): HTMLElement => {
  if (!(el instanceof HTMLElement)) throw new Error(`not an HTML element: ${el.localName}`);
  return el;
};
const region = () => html(findTarget([document.body], { role: "complementary", name: "Studio" }));
const spread = (a: Rgb, b: Rgb) => Math.max(...a.map((v, i) => Math.abs(v - (b[i] ?? 0))));

/** A panel over a page of one color; `glass` unset is the panel as it always was. */
function overPage(wall: string, glass = true) {
  render(() => (
    <>
      <div style={{ position: "fixed", inset: "0", background: wall }} />
      <DockedPanel open glass={glass} aria-label="Studio">
        <DockedPanelBody>
          <p data-words>Colors</p>
          <p data-quiet class="text-muted-foreground">
            Quiet words
          </p>
        </DockedPanelBody>
      </DockedPanel>
    </>
  ));
}

/** The panel's drawn ground, at an empty spot near its foot. */
async function ground(): Promise<Rgb> {
  const box = region().getBoundingClientRect();
  return (await pixels(region()))(box.left + box.width / 2, box.bottom - 40);
}

async function groundOver(wall: string, glass = true): Promise<Rgb> {
  overPage(wall, glass);
  await settle();
  const read = await ground();
  cleanup();
  return read;
}

const seesThrough = async (glass = true) =>
  spread(await groundOver("white", glass), await groundOver("black", glass)) > 20;

describe("DockedPanel contract", () => {
  it("DP1 is a complementary region with its name", async () => {
    const { scope } = await mountScenario("DockedPanel", "beside");
    expect(findTarget(scope(), { role: "complementary", name: "Studio" })).toBeTruthy();
  });

  it("DP2 leaves the page behind it live and holds no focus", async () => {
    const { scope } = await mountScenario("DockedPanel", "beside");
    const behind = html(findTarget(scope(), { role: "button", name: "Page button" }));
    await press(behind);
    expect(screen.getByText("Pressed 1")).toBeTruthy();
    behind.focus();
    await userEvent.tab();
    expect(region().contains(document.activeElement)).toBe(true);
    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(behind);
  });

  it("DP3 the handle folds it to its header and back", async () => {
    onTestFinished(() => setViewportWidth(1024));
    const { scope } = await mountScenario("DockedPanel", "folded");
    const tall = region().getBoundingClientRect().height;
    const hide = findTarget(scope(), { role: "button", name: "Hide panel" });
    expect(hide.getAttribute("aria-expanded")).toBe("true");
    await press(hide);
    const show = findTarget(scope(), { role: "button", name: "Show panel" });
    expect(show.getAttribute("aria-expanded")).toBe("false");
    expect(region().getBoundingClientRect().height).toBeLessThan(tall);
    await press(show);
    expect(region().getBoundingClientRect().height).toBe(tall);
  });

  it("DP4 the page shows through the glass, blurred, once it has arrived", async () => {
    expect(await seesThrough()).toBe(true);
    overPage("white");
    await settle();
    expect(getComputedStyle(region()).backdropFilter).toContain("blur(");
  });

  it("DP5 nothing shows through while it arrives, and nothing is blurred", async () => {
    const arriving = async (wall: string) => {
      overPage(wall);
      const moves = region().getAnimations({ subtree: true });
      expect(moves.length).toBeGreaterThan(0);
      const enter = Math.max(
        ...region()
          .getAnimations()
          .map((move) => Number(move.effect?.getComputedTiming().endTime)),
      );
      for (const move of moves) {
        move.pause();
        move.currentTime = enter - 1;
      }
      expect(getComputedStyle(region()).backdropFilter).toBe("none");
      const read = await ground();
      cleanup();
      return read;
    };
    expect(spread(await arriving("white"), await arriving("black"))).toBeLessThanOrEqual(3);
  });

  it("DP6 nothing shows through under 768 px, or without glass", async () => {
    onTestFinished(() => setViewportWidth(1024));
    expect(await seesThrough(false)).toBe(false);
    await setViewportWidth(767);
    expect(await seesThrough()).toBe(false);
    overPage("white");
    expect(getComputedStyle(region()).backdropFilter).toBe("none");
  });

  it("DP7 with reduced motion it is glass at once", async () => {
    await commands.emulateMedia({ reducedMotion: "reduce" });
    overPage("white");
    for (const move of region().getAnimations({ subtree: true }))
      expect(Number(move.effect?.getComputedTiming().endTime)).toBeLessThanOrEqual(1);
    await settle();
    expect(getComputedStyle(region()).backdropFilter).toContain("blur(");
  });

  it("DP8 with reduced transparency nothing shows through", async () => {
    await commands.reduceTransparency(true);
    onTestFinished(() => commands.reduceTransparency(false));
    expect(matchMedia("(prefers-reduced-transparency: reduce)").matches).toBe(true);
    expect(await seesThrough()).toBe(false);
  });

  it("DP9 words read over white and over black in both themes", async () => {
    for (const theme of ["light", "dark"]) {
      document.documentElement.classList.toggle("dark", theme === "dark");
      for (const wall of ["white", "black"]) {
        overPage(wall);
        await settle();
        const under = await ground();
        for (const words of ["[data-words]", "[data-quiet]"]) {
          const el = region().querySelector(words);
          if (!el) throw new Error(`no ${words}`);
          const ink = painted(getComputedStyle(el).color);
          expect(contrast(ink, under), `${words} over ${wall}, ${theme}`).toBeGreaterThanOrEqual(
            4.5,
          );
        }
        cleanup();
      }
    }
  });
});
