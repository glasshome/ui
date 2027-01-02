import { cleanup, render } from "@solidjs/testing-library";
import { createSignal, flush } from "solid-js";
import { afterEach, describe, expect, it, onTestFinished } from "vitest";
import { findAll, findTarget } from "../../dev/harness/steps";
import { Dock } from "../../src/solid";
import { press } from "../press.js";
import { contrast, painted } from "../harness/contrast";
import { mountScenario, settle } from "../harness/mount";
import { pixels } from "../harness/pixels";

afterEach(cleanup);

const pages = (scope: ParentNode[]) =>
  findAll(scope, { role: "button" }).filter((el) =>
    /^Page \d+$/.test(el.getAttribute("aria-label") ?? ""),
  );

describe("Dock contract", () => {
  it("DK1 every item is a button named by its label, on one page", async () => {
    const { scope } = await mountScenario("Dock", "fits");
    for (const name of ["Board 1", "Board 2", "Board 3"]) {
      expect(findAll(scope(), { role: "button", name })).toHaveLength(1);
    }
    expect(pages(scope())).toHaveLength(0);
  });

  it("DK2 more items than room page the strip, which ends on a whole item", async () => {
    const { scope } = await mountScenario("Dock", "pages");
    await expect.poll(() => pages(scope()).length).toBeGreaterThan(1);
    expect(pages(scope())[0]?.getAttribute("aria-current")).toBe("true");
    const first = findTarget(scope(), { role: "button", name: "Board 1" }).getBoundingClientRect();
    const second = findTarget(scope(), { role: "button", name: "Board 2" }).getBoundingClientRect();
    const strip = findTarget(scope(), { role: "button", name: "Board 1" }).closest(
      '[data-slot="dock-bar"]',
    );
    if (!strip) throw new Error("no dock strip");
    const step = second.left - first.left;
    const shown = (strip.getBoundingClientRect().width + step - first.width) / step;
    expect(Math.abs(shown - Math.round(shown))).toBeLessThan(0.05);
  });

  it("DK3 pressing a page turns to it", async () => {
    const { scope } = await mountScenario("Dock", "pages");
    await expect.poll(() => pages(scope()).length).toBeGreaterThan(1);
    const second = findTarget(scope(), { role: "button", name: "Page 2" });
    const strip = findTarget(scope(), { role: "button", name: "Board 1" }).closest(
      '[data-slot="dock-bar"]',
    );
    if (!strip) throw new Error("no dock strip");
    const scrolled = new Promise<void>((done) =>
      strip.addEventListener("scrollend", () => done(), { once: true }),
    );
    await press(second);
    await scrolled;
    expect(second.getAttribute("aria-current")).toBe("true");
  });

  it("DK4 a steady bar blurs nothing behind it", () => {
    const blurred = (steady: boolean) => {
      const view = render(() => <Dock steady={steady} items={[]} />);
      const filters = [...view.container.querySelectorAll("*")].map(
        (el) => getComputedStyle(el).backdropFilter,
      );
      cleanup();
      return filters.some((filter) => filter !== "none" && filter !== "");
    };
    expect(blurred(false)).toBe(true);
    expect(blurred(true)).toBe(false);
  });

  it("DK5 nothing under a steady bar shows through it", () => {
    const view = render(() => <Dock steady items={[]} />);
    const bar = view.container.querySelector(".glass");
    if (!bar) throw new Error("no bar");
    const probe = document.createElement("canvas").getContext("2d");
    if (!probe) throw new Error("no canvas");
    // Two equal stops are the bar's own fill; a colour the canvas refuses leaves it clear.
    const fill = /linear-gradient\((\w+\([^()]*\)), \1\)/.exec(
      getComputedStyle(bar).backgroundImage,
    )?.[1];
    if (!fill) throw new Error("the bar draws no fill");
    probe.fillStyle = "transparent";
    probe.fillStyle = fill;
    probe.fillRect(0, 0, 1, 1);
    expect(probe.getImageData(0, 0, 1, 1).data[3]).toBe(255);
  });

  it("DK6 a modal over the page stills the sway of edit mode", () => {
    const [covered, setCovered] = createSignal(false);
    const view = render(() => (
      <div data-page="" data-page-covered={covered() ? "" : undefined}>
        <Dock editing items={[{ id: "a", icon: "lucide:house", label: "Board 1" }]} />
      </div>
    ));
    const states = () =>
      new Set(
        view.container
          .getAnimations({ subtree: true })
          .filter((a) => a.effect?.getComputedTiming().iterations === Number.POSITIVE_INFINITY)
          .map((a) => a.playState),
      );
    expect(states()).toEqual(new Set(["running"]));
    setCovered(true);
    flush();
    expect(states()).toEqual(new Set(["paused"]));
  });

  it("DK7 icons read on the glass over white and over black in both themes", async () => {
    const root = document.documentElement;
    onTestFinished(() => root.classList.remove("dark"));
    for (const theme of ["light", "dark"]) {
      root.classList.toggle("dark", theme === "dark");
      for (const wall of ["white", "black"]) {
        const view = render(() => (
          <div data-testid="wall" style={{ background: wall, padding: "40px" }}>
            <Dock
              items={[{ id: "a", icon: <i />, label: "Board 1" }]}
              companion={<span style={{ width: "120px", height: "40px" }} />}
              companionOpen
            />
          </div>
        ));
        await settle();
        const at = await pixels(view.getByTestId("wall"));
        const icon = view.container.querySelector('[data-slot="dock-item-icon"]');
        if (!icon) throw new Error("no icon");
        const ink = painted(getComputedStyle(icon).color);
        for (const slot of ["dock-surface", "dock-companion"]) {
          const box = view.container.querySelector(`[data-slot="${slot}"]`);
          if (!box) throw new Error(`no ${slot}`);
          const { left, top, height } = box.getBoundingClientRect();
          const under = at(left + 4, top + height / 2);
          expect(contrast(ink, under), `${slot} over ${wall}, ${theme}`).toBeGreaterThanOrEqual(
            4.5,
          );
        }
        cleanup();
      }
    }
  });

  it("DK8 the plain look draws no remove badge and holds every item still", () => {
    const looks = (editLook: "badges" | "plain") => {
      const view = render(() => (
        <Dock
          editing
          editLook={editLook}
          onRemove={() => {}}
          items={[{ id: "a", icon: <i />, label: "Board 1" }]}
        />
      ));
      const remove = view.queryAllByRole("button", { name: /^Remove/ }).length;
      const sways = view.container
        .getAnimations({ subtree: true })
        .some((a) => a.effect?.getComputedTiming().iterations === Number.POSITIVE_INFINITY);
      cleanup();
      return { remove, sways };
    };
    expect(looks("badges")).toEqual({ remove: 1, sways: true });
    expect(looks("plain")).toEqual({ remove: 0, sways: false });
  });

  it("DK9 the open item is named by its whole label, wider, and a press edits it", async () => {
    const { scope } = await mountScenario("Dock", "editing");
    await settle();
    const button = (name: string) => findTarget(scope(), { role: "button", name });
    const width = (name: string) => button(name).getBoundingClientRect().width;
    expect(width("Living room, edit")).toBeGreaterThan(width("Kitchen") * 2);
    await press(button("Living room, edit"));
    expect(findAll(scope(), { role: "button", name: "Living room, close" })).toHaveLength(1);
  });

  it("DK10 the companion stands beside a dock with room, and above one without", async () => {
    const boxes = async (id: string) => {
      const { scope } = await mountScenario("Dock", id);
      await settle();
      const box = (name: string) =>
        findTarget(scope(), { role: "button", name }).getBoundingClientRect();
      const found = { item: box("Kitchen"), tool: box("Done") };
      cleanup();
      return found;
    };
    const row = await boxes("editing");
    expect(row.tool.left).toBeGreaterThan(row.item.right);
    expect(row.tool.top).toBeLessThan(row.item.bottom);
    const stacked = await boxes("editing-narrow");
    expect(stacked.tool.bottom).toBeLessThan(stacked.item.top);
  });
});
