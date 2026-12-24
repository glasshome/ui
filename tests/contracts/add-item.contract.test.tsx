import { cleanup, render } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";
import { runSteps } from "../../dev/harness/steps";
import {
  AddItem,
  DashboardPreview,
  dashboardPreviewRatio,
  ListRow,
  Panel,
  SectionIcon,
} from "../../src/solid";
import { press } from "../press.js";
import { input } from "../harness/input";
import { mountScenario, settle } from "../harness/mount";

afterEach(cleanup);

describe("AddItem contract", () => {
  it("A1 is one button that runs onPress, by pointer and by Enter", async () => {
    const { scope } = await mountScenario("AddItem", "shapes");
    const names = [...document.querySelectorAll("[data-slot=add-item]")].map(
      (el) => el.getAttribute("aria-label") ?? el.textContent,
    );
    expect(names).toEqual([
      "Add person",
      "Add widget",
      "Add dashboard",
      "Add picture",
      "Connect a device",
    ]);
    await runSteps(
      scope,
      [{ press: { role: "button", name: "Add person" } }, { key: "Enter" }],
      input,
      settle,
    );
    expect(document.querySelector("[data-out]")?.textContent).toBe("2");
  });

  it("A2 draws one outline and one plus in every shape", async () => {
    await mountScenario("AddItem", "shapes");
    const looks = [...document.querySelectorAll("[data-slot=add-item-outline]")].map((el) => {
      const { borderTopStyle, borderTopWidth, borderTopColor } = getComputedStyle(el);
      const plus = el.querySelector("[data-slot=icon]")?.getBoundingClientRect().width;
      return [borderTopStyle, borderTopWidth, borderTopColor, plus].join(" ");
    });
    expect(looks).toHaveLength(5);
    expect(new Set(looks).size).toBe(1);
    expect(looks[0]).toContain("dashed");
    const face = document.querySelector("[data-shape=face] [data-slot=add-item-outline]");
    const { width, height } = face?.getBoundingClientRect() ?? { width: 0, height: 1 };
    expect(width).toBe(height);
  });

  it("A3 a row's word starts where the other rows' words do", () => {
    const view = render(() => (
      <Panel aria-label="Devices">
        <ListRow leading={<SectionIcon icon="lucide:tablet" size="sm" />} title="Hallway" />
        <AddItem shape="row" label="Connect a device" onPress={() => {}} />
      </Panel>
    ));
    const left = (text: string) => view.getByText(text).getBoundingClientRect().left;
    expect(left("Connect a device")).toBe(left("Hallway"));
  });

  it("A4 while busy it keeps its box and its focus, and a press runs nothing", async () => {
    const [busy, setBusy] = createSignal(false);
    let runs = 0;
    const view = render(() => (
      <AddItem shape="square" label="Add" busy={busy()} onPress={() => (runs += 1)} />
    ));
    const button = view.getByRole("button", { name: "Add" });
    const outline = () => view.container.querySelector("[data-slot=add-item-outline]");
    const before = outline()?.getBoundingClientRect().height;
    await press(button);
    expect(runs).toBe(1);
    button.focus();
    setBusy(true);
    await settle();
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect(
      view.container.querySelector("[data-slot=add-item-outline] [role=status]"),
    ).not.toBeNull();
    expect(outline()?.getBoundingClientRect().height).toBe(before);
    await press(button);
    expect(runs).toBe(1);
    expect(document.activeElement).toBe(button);
  });

  it("A5 a wide one with a ratio is as high as the dashboard beside it", () => {
    const view = render(() => (
      <div style={{ display: "grid", "grid-template-columns": "200px 200px" }}>
        <DashboardPreview columns={12} rows={8} tiles={[]} />
        <AddItem shape="wide" label="Add" ratio={dashboardPreviewRatio(12, 8)} onPress={() => {}} />
      </div>
    ));
    const height = (slot: string) =>
      view.container.querySelector(`[data-slot=${slot}]`)?.getBoundingClientRect().height ?? 0;
    expect(height("dashboard-preview")).toBeGreaterThan(0);
    expect(height("add-item-outline")).toBeCloseTo(height("dashboard-preview"), 0);
  });

  it("A6 the word stands under the outline, and beside it in a row", async () => {
    await mountScenario("AddItem", "shapes");
    const places = [...document.querySelectorAll<HTMLElement>("[data-slot=add-item]")].map((el) => {
      const outline = el.querySelector("[data-slot=add-item-outline]")?.getBoundingClientRect();
      const word = el.querySelector("[data-slot=add-item-label]")?.getBoundingClientRect();
      if (!outline || !word) throw new Error("no outline or word");
      return [el.dataset.shape, word.top >= outline.bottom ? "under" : "beside"].join(" ");
    });
    expect(places).toEqual([
      "face under",
      "cell under",
      "wide under",
      "square under",
      "row beside",
    ]);
  });
});
