import { cleanup, render } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { PreviewStage, type StageMode } from "../../src/solid";
import { mountScenario, settle } from "../harness/mount";

afterEach(cleanup);

function part(selector: string): HTMLElement {
  const found = document.querySelector<HTMLElement>(selector);
  if (!found) throw new Error(`no ${selector}`);
  return found;
}
const rect = (selector: string) => part(selector).getBoundingClientRect();
const STAGE = '[data-slot="preview-stage"]';
const ROOM = '[data-slot="preview-stage-room"]';
const MODE = '[data-slot="preview-stage-mode"]';
const CONTROLS = '[data-slot="preview-stage-controls"] > *';

describe("PreviewStage contract", () => {
  it("C1 one named group holds the preview, and nothing stands in for what is not given", async () => {
    await mountScenario("PreviewStage", "plain");
    const group = page.getByRole("group", { name: "Paper" });
    expect(group.elements()).toHaveLength(1);
    expect(group.element().contains(part("[data-preview]"))).toBe(true);
    expect(page.getByRole("button").elements()).toHaveLength(0);
    for (const slot of ["wallpaper", "mode", "controls"]) {
      expect(document.querySelector(`[data-slot="preview-stage-${slot}"]`)).toBeNull();
    }
  });

  describe.each([
    [360, 400],
    [760, 820],
  ])("in a stage of %i by %i px", (width, height) => {
    it("C2 the preview stands in the middle, clear of the button and the controls", async () => {
      await page.viewport(1024, 900);
      render(() => (
        <div style={{ width: `${width}px` }}>
          <PreviewStage
            class={height === 820 ? "h-[820px]" : undefined}
            aria-label="Board"
            mode="day"
            onModeChange={() => {}}
            modeLabel="See it at night"
            controls={<button type="button">Phone</button>}
          >
            <div data-preview="" class="aspect-3/2 w-[min(100cqw,150cqh)]" />
          </PreviewStage>
        </div>
      ));
      await settle();
      const [stage, preview] = [rect(STAGE), rect("[data-preview]")];
      expect(preview.width).toBeGreaterThan(width * 0.8);
      expect(preview.left - stage.left).toBeCloseTo(stage.right - preview.right, 0);
      expect(preview.top).toBeGreaterThanOrEqual(rect(MODE).bottom);
      expect(preview.bottom).toBeLessThanOrEqual(rect(CONTROLS).top);
    });
  });

  it("C3 what is taller than the stage scrolls inside it, by keyboard too", async () => {
    await mountScenario("PreviewStage", "board");
    expect(part(ROOM).tabIndex).toBe(-1);
    await page.getByRole("button", { name: "Phone" }).click();
    await settle();
    const room = part(ROOM);
    expect(room.tabIndex).toBe(0);
    expect(rect("[data-preview]").top).toBeGreaterThanOrEqual(rect(MODE).bottom);
    room.focus();
    await userEvent.keyboard("{End}");
    await expect
      .poll(() => Math.ceil(room.scrollTop + room.clientHeight))
      .toBeGreaterThanOrEqual(room.scrollHeight);
    expect(rect("[data-preview]").bottom).toBeLessThanOrEqual(rect(CONTROLS).top);
    await page.getByRole("button", { name: "Tablet" }).click();
    await settle();
    expect(room.tabIndex).toBe(-1);
  });

  it("C4 the day and night button is named by what it does next and asks for the other mode", async () => {
    await mountScenario("PreviewStage", "board");
    await page.getByRole("button", { name: "See it by day" }).click();
    expect(part(STAGE).dataset.mode).toBe("day");
    await expect.element(page.getByRole("button", { name: "See it at night" })).toBeVisible();
    cleanup();
    const asked: StageMode[] = [];
    render(() => (
      <PreviewStage
        aria-label="Board"
        mode="day"
        modeLabel="See it at night"
        onModeChange={(mode) => asked.push(mode)}
      >
        <div />
      </PreviewStage>
    ));
    await page.getByRole("button", { name: "See it at night" }).click();
    expect(asked).toEqual(["night"]);
  });

  it("C5 the controls stay inside a 360 px stage and take presses over the preview", async () => {
    await page.viewport(360, 740);
    await mountScenario("PreviewStage", "board");
    await page.getByRole("button", { name: "Phone" }).click();
    await settle();
    const [stage, controls] = [rect(STAGE), rect(CONTROLS)];
    expect(controls.left).toBeGreaterThanOrEqual(stage.left);
    expect(controls.right).toBeLessThanOrEqual(stage.right);
    expect(rect("[data-preview]").bottom).toBeGreaterThan(controls.top);
    await page.getByRole("button", { name: "Tablet" }).click();
    expect(part("[data-preview]").dataset.preview).toBe("Tablet");
  });

  it("C6 nothing moves at rest and the stage blurs nothing", async () => {
    await mountScenario("PreviewStage", "board");
    expect(document.getAnimations()).toHaveLength(0);
    for (const el of [part(STAGE), ...part(STAGE).querySelectorAll("*")]) {
      expect(getComputedStyle(el).backdropFilter).toBe("none");
    }
  });
});
