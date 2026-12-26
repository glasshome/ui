import { cleanup, render } from "@solidjs/testing-library";
import { createSignal, For } from "solid-js";
import { afterEach, describe, expect, it, onTestFinished } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { LONG_NAME, Official } from "../../dev/catalog-pictures";
import { Badge, CatalogItem, CatalogItemSkeleton, HeroItem, Shelf } from "../../src/solid";
import { settle } from "../harness/mount";
import { press } from "../press";
import { setViewportWidth } from "../viewport";

afterEach(cleanup);

const NAMES = ["Weather", "Clock", "Light", "Music", "Energy", "Heating", "Lock", "Blinds"];
const nothing = () => {};

interface Setup {
  width: number;
  lines?: 1 | 3;
  names?: string[];
  loading?: boolean;
}

function Row(props: Setup) {
  const shape = () => (props.lines === 3 ? "rank" : "item");
  return (
    <div style={{ width: `${props.width}px` }}>
      <Shelf
        title="For your lights"
        lines={props.lines}
        loading={props.loading}
        skeleton={<For each={NAMES}>{() => <CatalogItemSkeleton shape={shape()} />}</For>}
      >
        <For each={props.names ?? NAMES}>
          {(name, index) => (
            <CatalogItem
              shape={shape()}
              rank={props.lines === 3 ? index() + 1 : undefined}
              name={name}
              icon="lucide:clock"
              by="by mira"
              onOpen={nothing}
            />
          )}
        </For>
      </Shelf>
    </div>
  );
}

async function wide() {
  await setViewportWidth(1400);
  onTestFinished(() => setViewportWidth(1024));
}

function track(): HTMLElement {
  const found = document.querySelector<HTMLElement>('[data-slot="shelf-track"]');
  if (!found) throw new Error("no shelf-track");
  return found;
}

/** Whole columns in view, and how much of the next one shows. */
function columns() {
  const view = track().getBoundingClientRect();
  const boxes = [...track().children].map((item) => item.getBoundingClientRect());
  const lefts = [...new Set(boxes.map((box) => Math.round(box.left)))];
  const width = boxes[0]?.width ?? 0;
  const whole = lefts.filter((left) => left + width <= view.right + 1).length;
  return { whole, peek: view.right - (lefts[whole] ?? view.right), lefts, boxes };
}

const region = () => page.getByRole("region", { name: "For your lights" }).element();

describe("Shelf contract", () => {
  it("C1 the shelf is a region named by its heading, its state beside it", () => {
    render(() => (
      <Shelf title="Updates" state={<span data-testid="state">3 waiting</span>}>
        <CatalogItem name="Clock" icon="lucide:clock" onOpen={nothing} />
      </Shelf>
    ));
    const updates = page.getByRole("region", { name: "Updates", exact: true });
    const title = updates
      .getByRole("heading", { name: "Updates" })
      .element()
      .getBoundingClientRect();
    const state = updates.getByTestId("state").element().getBoundingClientRect();
    expect(state.left).toBeGreaterThan(title.left);
    expect(state.top).toBeLessThan(title.bottom);
    expect(state.bottom).toBeGreaterThan(title.top);
  });

  it("C2 the action is one button, described by the shelf's title", async () => {
    let presses = 0;
    render(() => (
      <Shelf title="Updates" action={{ label: "See all", onPress: () => presses++ }}>
        <CatalogItem name="Clock" icon="lucide:clock" onOpen={nothing} />
      </Shelf>
    ));
    const action = page.getByRole("button", { name: "See all", exact: true });
    await expect.element(action).toHaveAccessibleDescription("Updates");
    await press(action.element());
    expect(presses).toBe(1);
  });

  it("C2 the action carries its key", async () => {
    render(() => (
      <Shelf title="Updates" action={{ label: "See all", itemKey: "all", onPress: nothing }}>
        <CatalogItem name="Clock" icon="lucide:clock" onOpen={nothing} />
      </Shelf>
    ));
    const action = page.getByRole("button", { name: "See all", exact: true });
    await expect.element(action).toHaveAttribute("data-item-key", "all");
  });

  it("C3 two, four and five whole items show, and a part of the next", async () => {
    await wide();
    for (const [width, whole] of [
      [358, 2],
      [700, 4],
      [1200, 5],
    ] as const) {
      render(() => <Row width={width} />);
      const seen = columns();
      expect(seen.whole).toBe(whole);
      expect(seen.peek).toBeGreaterThanOrEqual(16);
      cleanup();
    }
  });

  it("C4 three lines stack three items to a column, the next column peeking in", async () => {
    await wide();
    for (const [width, whole] of [
      [358, 1],
      [700, 2],
      [1124, 3],
      [1200, 3],
    ] as const) {
      render(() => <Row width={width} lines={3} names={[...NAMES, "Fan", "Door", "Car", "Bin"]} />);
      const seen = columns();
      const first = seen.boxes.slice(0, 3);
      expect(new Set(first.map((box) => Math.round(box.left))).size).toBe(1);
      expect(new Set(first.map((box) => Math.round(box.top))).size).toBe(3);
      expect(seen.lefts).toHaveLength(4);
      expect(seen.whole).toBe(whole);
      expect(seen.peek).toBeGreaterThanOrEqual(16);
      cleanup();
    }
  });

  it("C5 Tab reaches every item and brings it whole into view", async () => {
    render(() => <Row width={358} />);
    for (const name of NAMES) {
      await userEvent.keyboard("{Tab}");
      await settle();
      const item = page.getByRole("button", { name, exact: true }).element();
      expect(document.activeElement).toBe(item);
      const [box, view] = [item.getBoundingClientRect(), track().getBoundingClientRect()];
      expect(box.left).toBeGreaterThanOrEqual(view.left - 1);
      expect(box.right).toBeLessThanOrEqual(view.right + 1);
    }
  });

  it("C6 a wheel scrolls the shelf and nothing is written to it", async () => {
    render(() => <Row width={358} />);
    await settle();
    const writes: MutationRecord[] = [];
    const observer = new MutationObserver((records) => writes.push(...records));
    observer.observe(region(), {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["class", "style", "data-clip-start", "data-clip-end"],
    });
    onTestFinished(() => observer.disconnect());
    const box = track().getBoundingClientRect();
    await commands.wheel(box.left + 40, box.top + 40, 0, 300);
    await settle();
    expect(track().scrollLeft).toBeGreaterThan(0);
    expect([...writes, ...observer.takeRecords()]).toEqual([]);
  });

  it("C7 the shelf is exactly as high loading as loaded, whatever the names", async () => {
    await wide();
    for (const lines of [1, 3] as const) {
      for (const width of [358, 700, 1200]) {
        for (const names of [NAMES, [LONG_NAME, ...NAMES]]) {
          const [loading, setLoading] = createSignal(true);
          render(() => <Row width={width} lines={lines} names={names} loading={loading()} />);
          const before = region().getBoundingClientRect().height;
          setLoading(false);
          await settle();
          expect(region().getBoundingClientRect().height).toBe(before);
          expect(page.getByRole("button", { name: names[0], exact: true }).elements()).toHaveLength(
            1,
          );
          cleanup();
        }
      }
    }
  });

  it("C8 a loading shelf is busy and Tab passes it by", async () => {
    render(() => (
      <>
        <Row width={358} loading />
        <button type="button">After</button>
      </>
    ));
    expect(region().getAttribute("aria-busy")).toBe("true");
    await userEvent.keyboard("{Tab}");
    expect(document.activeElement).toBe(page.getByRole("button", { name: "After" }).element());
  });

  it("C9 heroes stand one to a phone and two from 40rem, the next peeking in", async () => {
    await wide();
    for (const [width, whole] of [
      [358, 1],
      [900, 2],
    ] as const) {
      render(() => (
        <div style={{ width: `${width}px` }}>
          <Shelf title="Featured">
            <For each={NAMES}>
              {(name) => (
                <HeroItem name={name} icon="lucide:clock" line="The time" onOpen={nothing} />
              )}
            </For>
          </Shelf>
        </div>
      ));
      const seen = columns();
      expect(seen.whole).toBe(whole);
      expect(seen.peek).toBeGreaterThanOrEqual(16);
      cleanup();
    }
  });

  it("C10 without makers or numbers the skeleton says so and the shelf keeps its height", async () => {
    for (const lines of [1, 3] as const) {
      const [loading, setLoading] = createSignal(true);
      const shape = lines === 3 ? "rank" : "item";
      render(() => (
        <div style={{ width: "358px" }}>
          <Shelf
            title="For your lights"
            lines={lines}
            loading={loading()}
            skeleton={
              <For each={NAMES}>
                {() => <CatalogItemSkeleton shape={shape} by={false} rank={false} />}
              </For>
            }
          >
            <For each={NAMES}>
              {(name) => (
                <CatalogItem shape={shape} name={name} icon="lucide:clock" onOpen={nothing} />
              )}
            </For>
          </Shelf>
        </div>
      ));
      const before = region().getBoundingClientRect().height;
      setLoading(false);
      await settle();
      expect(region().getBoundingClientRect().height).toBe(before);
      cleanup();
    }
  });

  it("C11 on a phone the part of the next ranked column reaches its picture", () => {
    render(() => <Row width={358} lines={3} />);
    const picture = track().children[3]?.querySelector('[data-slot="catalog-item-picture"]');
    if (!picture) throw new Error("no fourth picture");
    const seen = track().getBoundingClientRect().right - picture.getBoundingClientRect().left;
    expect(seen).toBeGreaterThanOrEqual(16);
  });

  it("C12 on every phone a long badge leaves the maker its own line, whole, its mark on it", () => {
    for (const screen of [360, 375, 390, 393]) {
      for (const badge of ["Aktualisieren", "Mettre à jour"]) {
        render(() => (
          <div style={{ width: `${screen - 32}px` }}>
            <Shelf title="Popular" lines={3}>
              <CatalogItem
                shape="rank"
                rank={1}
                name="Weather"
                icon="lucide:clock"
                by={<Official />}
                badge={<Badge>{badge}</Badge>}
                onOpen={nothing}
              />
            </Shelf>
          </div>
        ));
        const at = (slot: string) => {
          const found = track().querySelector(`[data-slot="catalog-item${slot}"]`);
          if (!found) throw new Error(`no catalog-item${slot}`);
          return found;
        };
        const [item, name, by, word] = [at(""), at("-name"), at("-by"), at("-badge")].map((el) =>
          el.getBoundingClientRect(),
        );
        const mark = at("-by").querySelector("svg")?.getBoundingClientRect();
        const maker = at("-by-words");
        if (!item || !name || !by || !word || !mark) throw new Error("a part is missing");
        const where = `${badge} at ${screen}`;
        expect(by.height, where).toBe(16);
        expect(maker.scrollWidth, where).toBeLessThanOrEqual(maker.clientWidth);
        expect(mark.top, where).toBeGreaterThanOrEqual(by.top);
        expect(mark.bottom, where).toBeLessThanOrEqual(by.bottom);
        expect(mark.left - maker.getBoundingClientRect().right, where).toBeLessThanOrEqual(8);
        expect(word.right, where).toBeLessThanOrEqual(item.right);
        expect(word.bottom, where).toBeLessThanOrEqual(by.top);
        expect(name.right, where).toBeLessThanOrEqual(word.left);
        cleanup();
      }
    }
  });

  it("C13 a ranked row's maker stands under its name at every width, with a badge or without", async () => {
    await wide();
    for (const width of [328, 700, 1124]) {
      for (const badge of [undefined, "Pro"]) {
        render(() => (
          <div style={{ width: `${width}px` }}>
            <Shelf title="Popular" lines={3}>
              <CatalogItem
                shape="rank"
                name="Clock"
                icon="lucide:clock"
                by="by mira"
                badge={badge}
                onOpen={nothing}
              />
            </Shelf>
          </div>
        ));
        const [name, by] = ["-name", "-by"].map((slot) =>
          track().querySelector(`[data-slot="catalog-item${slot}"]`)?.getBoundingClientRect(),
        );
        if (!name || !by) throw new Error("a part is missing");
        expect(by.top).toBeGreaterThanOrEqual(name.bottom);
        expect(by.left).toBe(name.left);
        cleanup();
      }
    }
  });
});
