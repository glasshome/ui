import { cleanup, render } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { LONG_NAME } from "../../dev/catalog-pictures";
import { stageScale } from "../../src";
import { spanHeight, spanWidth } from "../../src/lib/stage-scale";
import { type StageMode, type StageSize, WidgetStage } from "../../src/solid";
import { contrast, painted } from "../harness/contrast";
import { mountScenario, settle } from "../harness/mount";
import { pixels } from "../harness/pixels";

afterEach(() => {
  cleanup();
  document.documentElement.classList.remove("dark");
});

const all = (slot: string, root: ParentNode = document) => [
  ...root.querySelectorAll<HTMLElement>(`[data-slot="${slot}"]`),
];
function part(slot: string, root: ParentNode = document): HTMLElement {
  const [found] = all(slot, root);
  if (!found) throw new Error(`no ${slot}`);
  return found;
}
const rect = (el: Element) => el.getBoundingClientRect();
const slide = () => {
  const found = all("carousel-item").find((el) => getComputedStyle(el).visibility === "visible");
  if (!found) throw new Error("no slide in view");
  return found;
};
const said = () => part("widget-stage-label").textContent;
const tabs = () => page.getByRole("tab").elements();
const size = (w: number, h: number, label = ""): StageSize => ({
  label,
  w,
  h,
  picture: <div />,
});

interface Setup {
  width: number;
  height?: number;
  sizes: StageSize[];
  ground?: string;
}
const Stage = (props: Setup) => (
  <div style={{ width: `${props.width}px` }}>
    <WidgetStage
      class={props.height === 820 ? "h-[820px]" : undefined}
      sizes={props.sizes}
      wallpaper={<div style={{ background: props.ground ?? "steelblue" }} />}
      mode="day"
      onModeChange={() => {}}
      modeLabel="See it at night"
      dotsLabel={(index, count) => `Size ${index} of ${count}`}
    />
  </div>
);

describe("WidgetStage contract", () => {
  it("C1 one size shows, named by its label and cells, with a named dot for each", async () => {
    await mountScenario("WidgetStage", "sizes");
    expect(page.getByRole("group").elements()).toHaveLength(1);
    await expect.element(page.getByRole("group", { name: "Colour 2 × 2" })).toBeVisible();
    expect(tabs().map((tab) => tab.getAttribute("aria-label"))).toEqual([
      "Size 1 of 3",
      "Size 2 of 3",
      "Size 3 of 3",
    ]);
    expect(said()).toBe("Colour2 × 2");
  });

  it("C2 a swipe, a dot and the arrow keys move the size, and the words with it", async () => {
    await mountScenario("WidgetStage", "sizes");
    const box = rect(part("widget-stage"));
    const middle = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
    await commands.drag(middle, { x: -160, y: 0 }, 4, 16);
    await settle();
    expect(slide().getAttribute("aria-label")).toBe("Slim 3 × 1");
    expect(said()).toBe("Slim3 × 1");
    await page.getByRole("tab", { name: "Size 3 of 3" }).click();
    await settle();
    expect(slide().getAttribute("aria-label")).toBe("Whole room 4 × 3");
    expect(said()).toBe("Whole room4 × 3");
    await userEvent.keyboard("{ArrowLeft}");
    await settle();
    expect(slide().getAttribute("aria-label")).toBe("Slim 3 × 1");
    expect(document.activeElement).toBe(tabs()[1]);
    await userEvent.keyboard("{ArrowRight}");
    await settle();
    expect(said()).toBe("Whole room4 × 3");
  });

  it("C3 one size draws no dots, and its words stay", async () => {
    await mountScenario("WidgetStage", "single");
    expect(tabs()).toHaveLength(0);
    expect(page.getByRole("tablist").elements()).toHaveLength(0);
    expect(said()).toBe("Colour2 × 2");
  });

  it("C4 no cell lies under the picture, and the ones round it keep the dashboard's grid", async () => {
    render(() => <Stage width={390} sizes={[size(3, 2)]} />);
    await settle();
    const picture = rect(part("widget-stage-picture"));
    const cells = all("widget-stage-cell").map(rect);
    expect(cells).toHaveLength(5 * 4 - 3 * 2);
    for (const cell of cells) {
      const apart =
        cell.right <= picture.left ||
        cell.left >= picture.right ||
        cell.bottom <= picture.top ||
        cell.top >= picture.bottom;
      expect(apart).toBe(true);
    }
    const scale = picture.width / spanWidth(3);
    const beside = cells.filter((cell) => cell.left >= picture.right);
    const over = cells.filter((cell) => cell.bottom <= picture.top);
    expect(Math.min(...beside.map((c) => c.left)) - picture.right).toBeCloseTo(16 * scale, 0);
    expect(picture.top - Math.max(...over.map((c) => c.bottom))).toBeCloseTo(16 * scale, 0);
    expect(cells[0]?.width).toBeCloseTo(90 * scale, 0);
    expect(cells[0]?.height).toBeCloseTo(70 * scale, 0);
  });

  it("C5 the cells fade outwards", async () => {
    render(() => <Stage width={390} ground="black" sizes={[size(2, 2)]} />);
    await settle();
    const read = await pixels(part("widget-stage"));
    const cell = all("widget-stage-cell")
      .map(rect)
      .find((box) => box.right <= rect(part("widget-stage-picture")).left && box.top > 100);
    if (!cell) throw new Error("no cell beside the picture");
    const y = (cell.top + cell.bottom) / 2;
    const [outer] = read(cell.left + 4, y);
    const [inner] = read(cell.right - 4, y);
    expect(inner).toBeGreaterThan(outer + 8);
  });

  it("C6 the day and night button is named by what it does next, and keeps the size shown", async () => {
    await mountScenario("WidgetStage", "sizes");
    await page.getByRole("tab", { name: "Size 2 of 3" }).click();
    await page.getByRole("button", { name: "See it by day" }).click();
    await settle();
    expect(part("widget-stage").dataset.mode).toBe("day");
    expect(said()).toBe("Slim3 × 1");
    await page.getByRole("button", { name: "See it at night" }).click();
    await expect.element(page.getByRole("button", { name: "See it by day" })).toBeVisible();
    cleanup();
    const asked: StageMode[] = [];
    render(() => (
      <WidgetStage
        sizes={[size(2, 2)]}
        mode="day"
        modeLabel="See it at night"
        onModeChange={(mode) => asked.push(mode)}
      />
    ));
    await page.getByRole("button", { name: "See it at night" }).click();
    expect(asked).toEqual(["night"]);
    cleanup();
    await mountScenario("WidgetStage", "single");
    expect(page.getByRole("button").elements()).toHaveLength(0);
  });

  describe.each([
    [360, 400, 1.2],
    [760, 820, 1.7],
  ])("in a stage %i px wide", (width, height, cap) => {
    it("C7 every size has one scale and stays inside", async () => {
      const [at, setAt] = createSignal(width);
      const sizes = [size(2, 2), size(12, 8), size(4, 1)];
      await page.viewport(1024, 900);
      render(() => <Stage width={at()} height={height} sizes={sizes} />);
      await settle();
      const holds = (now: number) => {
        const scale = stageScale(sizes, { width: now, height, top: 68 }, cap);
        const stage = rect(part("widget-stage"));
        all("widget-stage-picture").forEach((picture, i) => {
          const box = rect(picture);
          expect(box.width).toBeCloseTo(spanWidth(sizes[i]?.w ?? 0) * scale, 0);
          expect(box.height).toBeCloseTo(spanHeight(sizes[i]?.h ?? 0) * scale, 0);
        });
        const shown = rect(part("widget-stage-picture", slide()));
        expect(shown.left).toBeGreaterThanOrEqual(stage.left);
        expect(shown.right).toBeLessThanOrEqual(stage.right);
      };
      holds(width);
      setAt(width - 40);
      await settle();
      holds(width - 40);
      await page.viewport(1024, 768);
    });
  });

  describe.each([
    ["white", "light"],
    ["white", "dark"],
    ["black", "light"],
    ["black", "dark"],
  ])("over a %s wallpaper in a %s theme", (ground, theme) => {
    it("C8 the words read", async () => {
      document.documentElement.classList.toggle("dark", theme === "dark");
      render(() => (
        <Stage width={390} ground={ground} sizes={[size(2, 2, "Colour"), size(1, 1)]} />
      ));
      await settle();
      const label = part("widget-stage-label");
      const inks = [...label.querySelectorAll("span")].map((el) => getComputedStyle(el).color);
      expect(inks).toHaveLength(2);
      const box = rect(label);
      const read = await pixels(part("widget-stage"));
      const ground4 = read(box.left + 6, (box.top + box.bottom) / 2);
      for (const ink of inks) {
        const [r, g, b] = ground4;
        expect(contrast(painted(`rgb(${r} ${g} ${b})`, ink), ground4)).toBeGreaterThanOrEqual(4.5);
      }
      const button = rect(part("widget-stage-mode"));
      const plate = read(button.left + 8, (button.top + button.bottom) / 2);
      const icon = painted(getComputedStyle(part("widget-stage-mode")).color);
      expect(contrast(icon, plate)).toBeGreaterThanOrEqual(4.5);
    });
  });

  it("C9 the dots and the button are 44 px targets inside a 360 px stage", async () => {
    const six = Array.from({ length: 6 }, (_, i) => size((i % 4) + 1, 1));
    render(() => <Stage width={360} sizes={six} />);
    await settle();
    const stage = rect(part("widget-stage"));
    const targets = [...tabs(), part("widget-stage-mode")];
    expect(targets).toHaveLength(7);
    for (const target of targets) {
      const box = rect(target);
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.left).toBeGreaterThanOrEqual(stage.left);
      expect(box.right).toBeLessThanOrEqual(stage.right);
      expect(box.bottom).toBeLessThanOrEqual(stage.bottom);
      const hit = document.elementFromPoint(box.left + box.width / 2, box.top + 3);
      expect(target.contains(hit)).toBe(true);
    }
  });

  describe.each([
    [639, 16, 1.2],
    [640, 16, 1.7],
    [799, 20, 1.2],
    [800, 20, 1.7],
  ])("in a stage %i px wide with a root of %i px", (width, root, cap) => {
    it("C12 a small widget stands at the cap, the larger one from 40rem", async () => {
      await page.viewport(1024, 900);
      render(() => (
        <>
          <style>{`html { font-size: ${root}px }`}</style>
          <Stage width={width} height={820} sizes={[size(2, 1)]} />
        </>
      ));
      await settle();
      expect(rect(part("widget-stage-picture")).width).toBeCloseTo(spanWidth(2) * cap, 0);
    });
  });

  describe.each(["white", "black"])("over a %s wallpaper", (ground) => {
    it("C13 the focus ring shows round a dot and round the button", async () => {
      render(() => <Stage width={390} ground={ground} sizes={[size(1, 1), size(1, 1)]} />);
      await settle();
      const wall = painted(ground);
      await userEvent.keyboard("{Tab}");
      await settle();
      const button = part("widget-stage-mode");
      expect(document.activeElement).toBe(button);
      const plate = rect(button);
      const middle = (plate.top + plate.bottom) / 2;
      const onButton = await pixels(part("widget-stage"));
      const [ring, inside] = [onButton(plate.left + 1, middle), onButton(plate.left + 6, middle)];
      expect(contrast(ring, inside)).toBeGreaterThanOrEqual(3);

      await userEvent.keyboard("{Tab}");
      await settle();
      const dot = tabs()[0];
      if (!dot) throw new Error("no dot");
      expect(document.activeElement).toBe(dot);
      const mark = Number.parseFloat(getComputedStyle(dot, "::before").height);
      const box = rect(dot);
      const [x, edge] = [(box.left + box.right) / 2, (box.top + box.bottom) / 2 - mark / 2];
      const onDot = await pixels(part("widget-stage"));
      const [white, dark] = [onDot(x, edge - 5), onDot(x, edge - 7)];
      expect(contrast(white, dark)).toBeGreaterThanOrEqual(3);
      expect(Math.max(contrast(white, wall), contrast(dark, wall))).toBeGreaterThanOrEqual(3);
    });
  });

  describe.each([
    [100_000, 100_000],
    [1, 100_000],
    [Number.NaN, Number.POSITIVE_INFINITY],
    [0, -4],
  ])("given a size of %d by %d", (w, h) => {
    it("C14 the stage draws the cells that can be seen, and its picture stays inside", async () => {
      render(() => <Stage width={390} sizes={[size(w, h)]} />);
      await settle();
      expect(all("widget-stage-cell").length).toBeLessThan(400);
      for (const cell of all("widget-stage-cell")) {
        expect(rect(cell).width).toBeGreaterThanOrEqual(1);
        expect(rect(cell).height).toBeGreaterThanOrEqual(1);
      }
      const [stage, picture] = [
        rect(part("widget-stage")),
        rect(part("widget-stage-picture", slide())),
      ];
      expect(picture.width).toBeGreaterThan(0);
      expect(picture.left).toBeGreaterThanOrEqual(stage.left);
      expect(picture.right).toBeLessThanOrEqual(stage.right);
      expect(picture.top).toBeGreaterThanOrEqual(stage.top);
      expect(picture.bottom).toBeLessThanOrEqual(stage.bottom);
      expect(said()).toMatch(/^\d+ × \d+$/);
    });
  });

  it("C15 a picture has no size until its stage is measured, so its first drawn size is its own", async () => {
    render(() => <Stage width={360} sizes={[size(4, 1)]} />);
    const first = rect(part("widget-stage-picture")).width;
    await settle();
    const own = rect(part("widget-stage-picture")).width;
    expect(own).toBeGreaterThan(100);
    expect([0, own]).toContain(first);
  });

  it("C10 nothing moves at rest and nothing blurs what is behind it", async () => {
    await mountScenario("WidgetStage", "sizes");
    expect(document.getAnimations()).toHaveLength(0);
    for (const el of part("widget-stage").querySelectorAll("*")) {
      expect(getComputedStyle(el).backdropFilter).toBe("none");
    }
  });

  it("C11 a long label ends in an ellipsis with the cells whole beside it", async () => {
    render(() => <Stage width={360} sizes={[size(2, 2, LONG_NAME)]} />);
    await settle();
    const [words, cells] = part("widget-stage-label").querySelectorAll("span");
    if (!words || !cells) throw new Error("no words");
    expect(words.scrollWidth).toBeGreaterThan(words.clientWidth);
    expect(cells.scrollWidth).toBeLessThanOrEqual(cells.clientWidth);
    expect(rect(cells).right).toBeLessThan(rect(part("widget-stage")).right);
  });
});
