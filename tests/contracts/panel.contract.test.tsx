import { cleanup, render } from "@solidjs/testing-library";
import { createSignal, Show } from "solid-js";
import { page } from "vitest/browser";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { runSteps } from "../../dev/harness/steps";
import type { Step } from "../../dev/harness/types";
import {
  AskRows,
  IconCell,
  IconTile,
  ListRow,
  Panel,
  PanelAnchor,
  PanelBand,
  PanelBody,
  PanelHead,
  PanelPage,
  PanelSection,
  RowList,
  SectionIcon,
  SectionRow,
  SectionRowSkeletons,
  SwitchRow,
} from "../../src/solid";
import { input } from "../harness/input";
import { mountScenario, settle } from "../harness/mount";

afterEach(cleanup);

const find = (root: ParentNode, selector: string) => {
  const found = root.querySelector<HTMLElement>(selector);
  if (!found) throw new Error(`no ${selector}`);
  return found;
};
const box = (el: Element) => el.getBoundingClientRect();

const paint = (el: Element) => {
  const style = getComputedStyle(el);
  return {
    fill: style.backgroundColor === "rgba(0, 0, 0, 0)" && style.backgroundImage === "none",
    edge: ["Top", "Right", "Bottom", "Left"].every(
      (side) => style[`border${side}Width` as "borderTopWidth"] === "0px",
    ),
    shadow: style.boxShadow === "none",
  };
};

function Tall(props: { width: number; clear?: number; floor?: number }) {
  return (
    <div style={{ width: `${props.width}px`, height: "300px" }}>
      <Panel class="h-full" aria-label="Home" clear={props.clear} floor={props.floor}>
        <PanelPage>
          <PanelHead>
            <h2>Home</h2>
          </PanelHead>
          <PanelBody>
            <PanelBand>
              <PanelSection title="First">
                <div style={{ height: "200px" }} />
              </PanelSection>
              <PanelSection title="Second">
                <div style={{ height: "200px" }} />
              </PanelSection>
            </PanelBand>
            <PanelBand>
              <PanelSection title="Last">
                <button type="button">End</button>
              </PanelSection>
            </PanelBand>
          </PanelBody>
        </PanelPage>
      </Panel>
    </div>
  );
}

describe("Panel contract", () => {
  it("P1 the head stays while the body scrolls and nothing in the document changes", async () => {
    const view = render(() => <Tall width={500} />);
    await settle();
    const head = box(find(view.container, "[data-slot=panel-head]")).top;
    const body = find(view.container, "[data-slot=panel-body]");
    const changes: MutationRecord[] = [];
    const watch = new MutationObserver((records) => changes.push(...records));
    watch.observe(document, { subtree: true, childList: true, attributes: true });
    body.scrollTop = 120;
    await settle();
    expect(body.scrollTop).toBe(120);
    expect(box(find(view.container, "[data-slot=panel-head]")).top).toBe(head);
    expect(changes).toHaveLength(0);
    watch.disconnect();
  });

  it("P2 a row, a tile and a cell are flat on the panel", () => {
    const parts = () => (
      <>
        <ListRow title="Hallway" />
        <IconTile icon="lucide:users" label="Community" />
        <IconCell icon="lucide:clock" name="Clock" />
      </>
    );
    const slots = ["section-row", "icon-tile", "icon-cell"];
    const on = render(() => (
      <Panel aria-label="Home">
        <PanelBody>{parts()}</PanelBody>
      </Panel>
    ));
    for (const slot of slots)
      expect(paint(find(on.container, `[data-slot=${slot}]`)), slot).toEqual({
        fill: true,
        edge: true,
        shadow: true,
      });
    cleanup();
    const off = render(parts);
    for (const slot of slots)
      expect(paint(find(off.container, `[data-slot=${slot}]`)).shadow, slot).toBe(false);
  });

  it("P3 a dialog opened from the panel is off it", async () => {
    const { scope } = await mountScenario("Panel", "page");
    const step: Step = { press: { role: "button", name: "Open Hallway" } };
    await runSteps(scope, [step], input, settle);
    const row = find(document, "[role=dialog] [data-slot=section-row]");
    expect(paint(row).shadow).toBe(false);
  });

  it("P4 two sections start level from 42rem and stack below it", async () => {
    const tops = (width: number) => {
      const view = render(() => <Tall width={width} />);
      const [first, second] = [...view.container.querySelectorAll("[data-slot=panel-section]")];
      if (!first || !second) throw new Error("no pair");
      const [a, b] = [box(first), box(second)];
      cleanup();
      return { level: a.top === b.top, beside: b.left > a.right, under: b.top > a.bottom };
    };
    expect(tops(760)).toEqual({ level: true, beside: true, under: false });
    expect(tops(700)).toEqual({ level: false, beside: false, under: true });
  });

  it("P5 a row that draws nothing leaves no line", () => {
    const view = render(() => (
      <RowList>
        <div data-row="none" />
        <div data-row="first">One</div>
        <div data-row="gone" />
        <div data-row="second">Two</div>
      </RowList>
    ));
    const line = (row: string) =>
      getComputedStyle(find(view.container, `[data-row=${row}]`), "::before").borderTopWidth !==
        "0px" &&
      getComputedStyle(find(view.container, `[data-row=${row}]`), "::before").content !== "none";
    expect(["none", "first", "gone", "second"].map(line)).toEqual([false, false, false, true]);
  });

  it("P6 the last content rests above the room it keeps clear", async () => {
    const view = render(() => <Tall width={500} clear={80} />);
    await settle();
    const body = find(view.container, "[data-slot=panel-body]");
    body.scrollTop = body.scrollHeight;
    await settle();
    const end = box(view.getByRole("button", { name: "End" })).bottom;
    expect(end).toBeLessThanOrEqual(box(body).bottom - 80);
  });

  it("P7 a row that asks keeps its plate, and the row after it has no line", () => {
    const view = render(() => (
      <Panel aria-label="Devices">
        <RowList>
          <AskRows>
            <SectionRow asks>Let it in?</SectionRow>
          </AskRows>
          <div data-row="after">Hallway</div>
          <div data-row="next">Kitchen</div>
        </RowList>
      </Panel>
    ));
    expect(paint(find(view.container, "[data-slot=ask-row]")).shadow).toBe(false);
    const line = (row: string) =>
      getComputedStyle(find(view.container, `[data-row=${row}]`), "::before").content;
    expect(line("after")).toBe("none");
    expect(line("next")).not.toBe("none");
  });

  it("P8 held rows take the room their heights name", () => {
    const view = render(() => (
      <Panel aria-label="Devices">
        <SectionRowSkeletons heights={[52, 40]} />
      </Panel>
    ));
    expect(box(find(view.container, "[data-slot=section-row-skeletons]")).height).toBeCloseTo(
      92,
      0,
    );
  });

  it("P9 a lone narrow section and every list of rows end where the first of a pair ends", () => {
    const ends = (width: number) => {
      const view = render(() => (
        <div style={{ width: `${width}px` }}>
          <Panel aria-label="Home">
            <PanelBody>
              <PanelBand>
                <PanelSection title="First">
                  <RowList>
                    <ListRow title="Hallway" />
                  </RowList>
                </PanelSection>
                <PanelSection title="Second" />
              </PanelBand>
              <PanelBand>
                <PanelSection title="Lone" narrow>
                  <SwitchRow label="On" checked onChange={() => {}} />
                </PanelSection>
              </PanelBand>
            </PanelBody>
          </Panel>
        </div>
      ));
      const [first, , lone] = [...view.container.querySelectorAll("[data-slot=panel-section]")];
      const parts = [
        first,
        find(view.container, "[data-slot=row-list]"),
        lone,
        find(view.container, "[data-slot=field]"),
      ];
      const widths = parts.map((part) => (part ? Math.round(box(part).width) : -1));
      cleanup();
      return widths;
    };
    for (const width of [760, 1000, 1400]) expect(new Set(ends(width)).size, `${width}`).toBe(1);
    expect(ends(1400)[0]).toBe(480);
  });

  it("P13 rows off a panel end at 30rem, whatever size the browser's font is", () => {
    for (const [font, end] of [
      [16, 480],
      [20, 600],
    ] as const) {
      const view = render(() => (
        <div style={{ width: "1000px" }}>
          <style>{`html { font-size: ${font}px; }`}</style>
          <RowList>
            <SwitchRow label="On" checked onChange={() => {}} />
          </RowList>
        </div>
      ));
      for (const slot of ["row-list", "field"])
        expect(box(find(view.container, `[data-slot=${slot}]`)).width, slot).toBe(end);
      cleanup();
    }
  });

  it("P10 the pictures of two anchors stand level however long the words beside them", () => {
    const view = render(() => (
      <div style={{ width: "900px" }}>
        <Panel aria-label="Home">
          <PanelBody>
            <PanelBand>
              <PanelAnchor media={<SectionIcon icon="lucide:house" />} title="Home" />
              <PanelAnchor
                media={<SectionIcon icon="lucide:gem" />}
                title="Pro"
                line={<p style={{ height: "80px" }}>Two lines and more</p>}
              />
            </PanelBand>
          </PanelBody>
        </Panel>
      </div>
    ));
    const tops = [...view.container.querySelectorAll("[data-slot=section-icon]")].map(
      (icon) => box(icon).top,
    );
    expect(tops).toHaveLength(2);
    expect(tops[0]).toBe(tops[1]);
  });

  it("P11 nothing of the page is drawn in the room under a floating dock", async () => {
    const view = render(() => <Tall width={500} clear={80} floor={24} />);
    await settle();
    const panel = box(find(view.container, "[data-slot=panel]"));
    const body = find(view.container, "[data-slot=panel-body]");
    expect(box(body).bottom).toBeLessThanOrEqual(panel.bottom - 24);
    expect(box(body).bottom).toBeGreaterThan(panel.bottom - 27);
    body.scrollTop = body.scrollHeight;
    await settle();
    const end = box(view.getByRole("button", { name: "End" })).bottom;
    expect(end).toBeLessThanOrEqual(panel.bottom - 80);
  });

  it("P14 with nothing over it the last content rests as far above the home bar as above a bare edge", async () => {
    const ends = async (bar: number) => {
      const view = render(() => (
        <div style={{ "--safe-area-inset-bottom": `${bar}px` }}>
          <Tall width={500} />
        </div>
      ));
      await settle();
      const panel = box(find(view.container, "[data-slot=panel]"));
      const body = find(view.container, "[data-slot=panel-body]");
      const cut = panel.bottom - box(body).bottom;
      body.scrollTop = body.scrollHeight;
      await settle();
      const end = panel.bottom - box(view.getByRole("button", { name: "End" })).bottom;
      cleanup();
      return { cut, end };
    };
    const [bare, bar] = [await ends(0), await ends(34)];
    expect(bar.cut).toBe(bare.cut);
    expect(bar.end - bare.end).toBeCloseTo(34, 0);
  });

  it("P15 an action that leaves its title no room stands under it", async () => {
    const wide = (px: number) => <div style={{ width: `${px}px`, height: "40px" }} />;
    const view = render(() => (
      <div style={{ width: "266px" }}>
        <PanelAnchor title="Dock" action={wide(230)} />
        <PanelAnchor title="Motion" action={wide(110)} />
      </div>
    ));
    await settle();
    const [dock, motion] = [...view.container.querySelectorAll("[data-slot=panel-anchor]")].map(
      (anchor) => ({
        title: box(find(anchor, "h2,h3")),
        action: box(find(anchor, "[data-slot=panel-section-action]")),
      }),
    );
    if (!dock || !motion) throw new Error("no anchors");
    expect(dock.title.width).toBeGreaterThan(30);
    expect(dock.action.top).toBeGreaterThanOrEqual(dock.title.bottom);
    expect(dock.action.right).toBeLessThanOrEqual(box(view.container).left + 266);
    expect(motion.action.top).toBeLessThan(motion.title.bottom);
  });

  it("P16 a title stands level with its neighbor's, its action beside it or under it", async () => {
    const wide = (px: number) => <div style={{ width: `${px}px`, height: "32px" }} />;
    const view = render(() => (
      <div style={{ width: "266px" }}>
        <PanelAnchor title="Dock" action={wide(230)} />
        <PanelAnchor title="Motion" action={wide(110)} />
        <PanelAnchor title="Style" />
      </div>
    ));
    await settle();
    const starts = [...view.container.querySelectorAll("[data-slot=panel-anchor]")].map(
      (anchor) => box(find(anchor, "h2,h3")).top - box(anchor).top,
    );
    expect(starts).toHaveLength(3);
    expect(Math.max(...starts) - Math.min(...starts)).toBeLessThan(0.5);
  });

  describe("in a window under 480 px high", () => {
    beforeEach(() => page.viewport(844, 390));
    afterEach(() => page.viewport(1024, 768));

    it("P12 the page scrolls, head and all, and the next one starts at its top", async () => {
      const [shown, setShown] = createSignal("Look");
      const view = render(() => (
        <div style={{ width: "500px", height: "300px" }}>
          <Panel class="h-full" aria-label="Settings">
            <Show when={shown()} keyed>
              {(name) => (
                <PanelPage>
                  <PanelHead>
                    <h2>{name}</h2>
                  </PanelHead>
                  <PanelBody>
                    <div style={{ height: "900px" }} />
                    <button type="button">End of {name}</button>
                  </PanelBody>
                </PanelPage>
              )}
            </Show>
          </Panel>
        </div>
      ));
      await settle();
      const top = box(find(view.container, "[data-slot=panel]")).top;
      const headTop = () => box(find(view.container, "[data-slot=panel-head]")).top - top;
      expect(Math.round(headTop())).toBeLessThanOrEqual(1);
      view.getByRole("button", { name: "End of Look" }).scrollIntoView();
      await settle();
      expect(headTop()).toBeLessThan(-300);
      setShown("Widgets");
      await settle();
      expect(view.getByRole("heading", { name: "Widgets" })).toBeTruthy();
      expect(Math.round(headTop())).toBeLessThanOrEqual(1);
      expect(headTop()).toBeGreaterThanOrEqual(0);
    });
  });
});
