import { cleanup, render } from "@solidjs/testing-library";
import { type JSX } from "@solidjs/web";
import { createSignal } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { LONG_NAME, PICTURES } from "../../dev/catalog-pictures";
import { runSteps } from "../../dev/harness/steps";
import type { Step } from "../../dev/harness/types";
import { CatalogItem, CatalogItemSkeleton, WidgetTrustBadge } from "../../src/solid";
import { input } from "../harness/input";
import { mountScenario, settle } from "../harness/mount";

afterEach(cleanup);

const CONTROLS = "button, a, input, select, textarea, [tabindex], [role=button]";
const SHAPES = ["item", "rank"] as const;
const BROKEN = "data:image/png;base64,AA==";

function part(name: string, root: ParentNode = document): HTMLElement {
  const found = root.querySelector<HTMLElement>(`[data-slot="catalog-item${name}"]`);
  if (!found) throw new Error(`no catalog-item${name}`);
  return found;
}

const rect = (name: string) => part(name).getBoundingClientRect();
const inWidth = (width: number, body: () => JSX.Element) =>
  render(() => <div style={{ width: `${width}px` }}>{body()}</div>);

function lines(name: HTMLElement): number {
  const range = document.createRange();
  range.selectNodeContents(name);
  return new Set([...range.getClientRects()].map((box) => Math.round(box.top))).size;
}

describe("CatalogItem contract", () => {
  it("C1 the item is one button named by its name and described by its badge and maker", async () => {
    await mountScenario("CatalogItem", "items");
    const run = (...steps: Step[]) => runSteps(() => [document], steps, input, settle);
    const out = () => document.querySelector("[data-out]")?.textContent;
    const button = page.getByRole("button", { name: "Weather", exact: true });
    await expect.element(button).toHaveAccessibleDescription(/Pro.*by GlassHome/);
    await run({ press: { role: "button", name: "Weather" } });
    expect(out()).toBe("Weather");
    await run({ press: { role: "button", name: "Front door" } }, { key: "Enter" });
    expect(out()).toBe("Front door");
  });

  it("C2 the button is the item's only control", async () => {
    for (const id of ["items", "rank"]) {
      await mountScenario("CatalogItem", id);
      const items = document.querySelectorAll('[data-slot="catalog-item"]');
      expect(items.length).toBeGreaterThan(1);
      for (const item of items) expect(item.querySelectorAll(CONTROLS)).toHaveLength(1);
      cleanup();
    }
  });

  it("C3 keyboard focus rings the picture, inside its own box", async () => {
    for (const shape of SHAPES) {
      inWidth(200, () => (
        <CatalogItem shape={shape} name="Clock" icon="lucide:clock" onOpen={() => {}} />
      ));
      await userEvent.keyboard("{Tab}");
      await settle();
      expect(document.activeElement).toBe(part("-button"));
      const ring = getComputedStyle(part("-picture"));
      expect(ring.outlineStyle).toBe("solid");
      const width = Number.parseFloat(ring.outlineWidth);
      expect(width).toBeGreaterThanOrEqual(2);
      expect(Number.parseFloat(ring.outlineOffset)).toBeLessThanOrEqual(-width);
      expect(getComputedStyle(part("-button")).outlineStyle).toBe("none");
      cleanup();
    }
  });

  it("C4 a ranked row draws its number, picture and name side by side", () => {
    inWidth(320, () => (
      <CatalogItem shape="rank" rank={3} name="Clock" icon="lucide:clock" onOpen={() => {}} />
    ));
    expect(part("-rank").textContent).toBe("3");
    const [rank, picture, name] = [rect("-rank"), rect("-picture"), rect("-name")];
    expect(rank.right).toBeLessThan(picture.left);
    expect(picture.right).toBeLessThan(name.left);
    const middle = (box: DOMRect) => (box.top + box.bottom) / 2;
    expect(middle(rank)).toBeCloseTo(middle(picture), 0);
    expect(middle(name)).toBeCloseTo(middle(picture), 0);
  });

  it("C5 without a maker or a badge the item ends at its name, which takes the whole width", () => {
    inWidth(200, () => <CatalogItem name="Clock" icon="lucide:clock" onOpen={() => {}} />);
    const bare = rect("-name");
    expect(rect("").bottom - bare.bottom).toBeLessThanOrEqual(1);
    expect(bare.left - rect("").left).toBeCloseTo(rect("").right - bare.right, 0);
    cleanup();
    inWidth(200, () => (
      <CatalogItem name="Clock" icon="lucide:clock" by="by mira" badge="New" onOpen={() => {}} />
    ));
    expect(rect("").bottom - rect("-name").bottom).toBeGreaterThan(10);
    expect(rect("-name").width).toBeLessThan(bare.width);
  });

  it("C6 a 60 character name takes two lines and stays inside the item", () => {
    expect(LONG_NAME).toHaveLength(60);
    for (const shape of SHAPES) {
      for (const width of shape === "item" ? [100, 166, 292] : [240, 306]) {
        inWidth(width, () => (
          <CatalogItem
            shape={shape}
            rank={1}
            name={LONG_NAME}
            icon="lucide:clock"
            by="by mira"
            badge="Pro"
            onOpen={() => {}}
          />
        ));
        const name = part("-name");
        const line = Number.parseFloat(getComputedStyle(name).lineHeight);
        expect(Math.round(name.clientHeight / line)).toBe(2);
        expect(lines(name)).toBeGreaterThanOrEqual(2);
        const [item, words] = [rect(""), rect("-name")];
        expect(words.left).toBeGreaterThan(item.left);
        expect(words.right).toBeLessThan(item.right);
        expect(rect("-by").bottom).toBeLessThanOrEqual(item.bottom);
        expect(part("").scrollWidth).toBeLessThanOrEqual(part("").clientWidth);
        cleanup();
      }
    }
  });

  it("C7 the icon stands in for a picture that failed, until one loads", async () => {
    const [src, setSrc] = createSignal(BROKEN);
    inWidth(200, () => (
      <CatalogItem
        name="Clock"
        icon="lucide:clock"
        hue={262}
        picture={<img src={src()} alt="" />}
        onOpen={() => {}}
      />
    ));
    const icon = () => document.querySelector('[data-slot="catalog-item-icon"]');
    await expect.poll(icon).not.toBeNull();
    const box = rect("-picture");
    setSrc(PICTURES.clock);
    await expect.poll(icon).toBeNull();
    expect(rect("-picture").height).toBe(box.height);
    cleanup();
    inWidth(200, () => <CatalogItem name="Clock" icon="lucide:clock" onOpen={() => {}} />);
    expect(icon()).not.toBeNull();
    expect(rect("-picture").height).toBe(box.height);
  });

  it("C10 a tall or a wide picture leaves the box its shape and shows whole", async () => {
    const drawing = (w: number, h: number) =>
      `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'/%3E`;
    for (const shape of SHAPES) {
      const boxes: string[] = [];
      for (const [w, h] of [
        [400, 900],
        [900, 200],
      ] as const) {
        inWidth(200, () => (
          <CatalogItem
            shape={shape}
            name="Clock"
            icon="lucide:clock"
            picture={<img src={drawing(w, h)} width={w} height={h} alt="" />}
            onOpen={() => {}}
          />
        ));
        await settle();
        const [box, image] = [rect("-picture"), part("-picture").querySelector("img")];
        if (!image) throw new Error("no picture");
        const inner = image.getBoundingClientRect();
        expect(inner.top).toBeGreaterThan(box.top);
        expect(inner.bottom).toBeLessThan(box.bottom);
        expect(getComputedStyle(image).objectFit).toBe("contain");
        boxes.push(`${box.width}x${box.height}`);
        cleanup();
      }
      expect(boxes[0]).toBe(boxes[1]);
    }
  });

  it("C8 the button carries its itemKey", () => {
    inWidth(200, () => (
      <CatalogItem name="Clock" icon="lucide:clock" itemKey="mira/clock" onOpen={() => {}} />
    ));
    expect(part("-button").dataset.itemKey).toBe("mira/clock");
  });

  it("C9 a skeleton is as high as the item it stands for, and silent", () => {
    for (const shape of SHAPES) {
      for (const width of [166, 292]) {
        inWidth(width, () => (
          <>
            <CatalogItem
              shape={shape}
              name="Clock"
              icon="lucide:clock"
              by="by mira"
              onOpen={() => {}}
            />
            <CatalogItemSkeleton shape={shape} />
          </>
        ));
        const skeleton = part("-skeleton");
        expect(skeleton.getBoundingClientRect().height).toBe(rect("").height);
        expect(skeleton.getAttribute("aria-hidden")).toBe("true");
        expect(skeleton.querySelector(CONTROLS)).toBeNull();
        cleanup();
      }
    }
  });

  it("C11 a skeleton without a maker or a number stands where such an item stands", () => {
    for (const shape of SHAPES) {
      for (const by of [true, false]) {
        for (const rank of shape === "rank" ? [true, false] : [false]) {
          inWidth(292, () => (
            <>
              <CatalogItem
                shape={shape}
                rank={rank ? 1 : undefined}
                name="Clock"
                icon="lucide:clock"
                by={by ? "by mira" : undefined}
                onOpen={() => {}}
              />
              <CatalogItemSkeleton shape={shape} by={by} rank={rank} />
            </>
          ));
          expect(rect("-skeleton").height).toBe(rect("").height);
          const bone = part("-skeleton").querySelector('[data-slot="skeleton"]');
          expect(bone?.getBoundingClientRect().left).toBe(rect("-picture").left);
          expect(rect("-skeleton").left).toBe(rect("").left);
          cleanup();
        }
      }
    }
  });

  it("C12 a maker too long for the item ends in an ellipsis, its mark still beside it", () => {
    for (const shape of SHAPES) {
      inWidth(shape === "item" ? 166 : 272, () => (
        <CatalogItem
          shape={shape}
          rank={1}
          name="Clock"
          icon="lucide:clock"
          by={
            <>
              by {LONG_NAME} <WidgetTrustBadge isOfficial />
            </>
          }
          onOpen={() => {}}
        />
      ));
      const words = part("-by-words");
      const mark = part("-by").querySelector("svg")?.getBoundingClientRect();
      if (!mark) throw new Error("no mark");
      expect(rect("-by").height).toBe(16);
      expect(words.textContent).toBe(`by ${LONG_NAME} `);
      expect(words.scrollWidth).toBeGreaterThan(words.clientWidth);
      expect(getComputedStyle(words).textOverflow).toBe("ellipsis");
      expect(mark.width).toBe(14);
      expect(mark.left).toBeGreaterThanOrEqual(words.getBoundingClientRect().right);
      expect(mark.right).toBeLessThanOrEqual(rect("").right);
      cleanup();
    }
  });

  it("C13 a badge never breaks a word of the name: beside it where the word fits, under it where not", () => {
    const WORDS = ["Energiebilanz", "Interruptor", "Binary Sensor", "Clock"];
    for (const name of WORDS) {
      for (const width of [120, 156, 166, 266]) {
        inWidth(width, () => (
          <CatalogItem
            name={name}
            icon="lucide:clock"
            by="by GlassHome"
            badge={<span style={{ width: "72px" }}>Actualiza</span>}
            onOpen={() => {}}
          />
        ));
        const words = part("-name");
        expect(words.scrollWidth).toBeLessThanOrEqual(words.clientWidth);
        expect(lines(words)).toBeLessThanOrEqual(name.split(" ").length);
        const [item, label, badge, by] = [rect(""), rect("-name"), rect("-badge"), rect("-by")];
        const beside = badge.left >= label.right && badge.top < label.bottom;
        const under = badge.top >= label.bottom && badge.bottom <= by.top;
        const fits = name === "Clock" && width >= 156;
        expect(beside || (under && !fits)).toBe(true);
        expect(badge.right).toBeLessThanOrEqual(item.right);
        cleanup();
      }
    }
  });

  it("C14 a filling picture covers the box, is cut at its corners and stays inside on hover", async () => {
    inWidth(180, () => (
      <CatalogItem
        fill
        name="Harbour"
        icon="lucide:palette"
        picture={<div data-fill-probe="" />}
        onOpen={() => {}}
      />
    ));
    const [box, drawing] = [part("-picture"), part("-drawing")];
    const covers = drawing.getBoundingClientRect();
    expect(covers.width).toBeCloseTo(box.clientWidth, 0);
    expect(covers.height).toBeCloseTo(box.clientHeight, 0);
    expect(getComputedStyle(drawing).borderRadius).toBe(
      getComputedStyle(part("-picture")).borderRadius,
    );
    expect(getComputedStyle(drawing).overflow).toBe("hidden");
    await page.getByRole("button", { name: "Harbour" }).hover();
    await settle();
    expect(part("-drawing").getBoundingClientRect().width).toBeCloseTo(box.clientWidth, 0);
  });
});
