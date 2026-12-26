import { cleanup, render } from "@solidjs/testing-library";
import { Show } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import { LONG_NAME } from "../../dev/catalog-pictures";
import { Button, CreatorRow, type CreatorRowProps, WidgetTrustBadge } from "../../src/solid";
import { mountScenario, settle } from "../harness/mount";

afterEach(cleanup);

const rect = (el: Element) => el.getBoundingClientRect();
function part(slot: string): HTMLElement {
  const found = document.querySelector<HTMLElement>(`[data-slot="${slot}"]`);
  if (!found) throw new Error(`no ${slot}`);
  return found;
}
const cut = (el: HTMLElement) => el.scrollWidth > el.clientWidth;

const Row = (props: CreatorRowProps & { width: number }) => (
  <div style={{ width: `${props.width}px` }}>
    <CreatorRow name={props.name} mark={props.mark} facts={props.facts} actions={props.actions} />
  </div>
);
const Two = (props: { words: [string, string] }) => (
  <>
    <Button variant="outline" size="touch">
      {props.words[0]}
    </Button>
    <Button variant="outline" size="touch">
      {props.words[1]}
    </Button>
  </>
);

describe("CreatorRow contract", () => {
  it("C1 the name, the mark and the facts read in order, and an action runs its own press", async () => {
    await mountScenario("CreatorRow", "makers");
    const [name, mark, facts] = [
      part("creator-row-name"),
      part("creator-row-mark"),
      part("creator-row-facts"),
    ];
    expect(name.textContent).toBe("GlassHome");
    expect(facts.textContent).toBe("21 widgets, in 35.3k homes");
    const after = Node.DOCUMENT_POSITION_FOLLOWING;
    expect(name.compareDocumentPosition(mark) & after).toBeTruthy();
    expect(mark.compareDocumentPosition(facts) & after).toBeTruthy();
    await page.getByRole("button", { name: "Ask for help" }).click();
    expect(document.querySelector("[data-out]")?.textContent).toBe("GlassHome");
  });

  it("C2 a long name is cut on one line with its mark whole, and the facts keep one line", async () => {
    render(() => (
      <Row width={328} name={LONG_NAME} mark={<WidgetTrustBadge isOfficial />} facts={LONG_NAME} />
    ));
    await settle();
    const [row, name, mark, facts] = [
      rect(part("creator-row")),
      part("creator-row-name"),
      part("creator-row-mark"),
      part("creator-row-facts"),
    ];
    expect(cut(name)).toBe(true);
    expect(cut(facts)).toBe(true);
    for (const el of [name, facts])
      expect(rect(el).height).toBeLessThan(2 * Number.parseFloat(getComputedStyle(el).fontSize));
    expect(rect(mark).left).toBeGreaterThanOrEqual(rect(name).right);
    expect(rect(mark).right).toBeLessThanOrEqual(row.right);
    expect(rect(mark).width).toBeGreaterThan(8);
  });

  describe.each<[string, [string, string]]>([
    ["German", ["Um Hilfe bitten", "Trinkgeld senden"]],
    ["French", ["Demander de l’aide", "Envoyer un pourboire"]],
  ])("in %s", (_, words) => {
    it("C3 at 360 px, two actions stand whole under the name", async () => {
      render(() => (
        <Row width={328} name={LONG_NAME} facts="21 widgets" actions={<Two words={words} />} />
      ));
      await settle();
      const row = rect(part("creator-row"));
      const buttons = page.getByRole("button").elements();
      expect(buttons).toHaveLength(2);
      for (const button of buttons) {
        const box = rect(button);
        expect(box.top).toBeGreaterThanOrEqual(rect(part("creator-row-facts")).bottom);
        expect(box.left).toBeGreaterThanOrEqual(row.left);
        expect(box.right).toBeLessThanOrEqual(row.right + 0.5);
        expect(button.scrollWidth).toBeLessThanOrEqual(button.clientWidth);
        expect(box.height).toBeGreaterThanOrEqual(44);
      }
    });
  });

  it("C4 on a wide row the actions stand beside the name, which gives way", async () => {
    render(() => (
      <Row
        width={700}
        name={`${LONG_NAME} ${LONG_NAME}`}
        facts="21 widgets"
        actions={<Two words={["Demander de l’aide", "Envoyer un pourboire"]} />}
      />
    ));
    await settle();
    const row = rect(part("creator-row"));
    const name = part("creator-row-name");
    expect(cut(name)).toBe(true);
    const boxes = page.getByRole("button").elements().map(rect);
    for (const box of boxes) {
      expect(box.left).toBeGreaterThan(rect(name).right);
      expect(box.top).toBeLessThan(rect(part("creator-row-facts")).bottom);
    }
    expect(Math.max(...boxes.map((box) => box.right))).toBeCloseTo(row.right, 0);
  });

  describe.each([328, 700])("in a row %i px wide", (width) => {
    it("C5 without actions the row is as high as its picture", () => {
      render(() => <Row width={width} name="mira" facts="1 widget" />);
      expect(rect(part("creator-row")).height).toBe(rect(part("avatar")).height);
    });
  });

  it("C7 an avatar and actions that turn out empty count as left out", () => {
    render(() => (
      <div style={{ width: "328px" }}>
        <CreatorRow
          name="mira"
          facts="1 widget"
          avatar={
            <>
              <Show when={false}>picture</Show>
              <Show when={false}>letters</Show>
            </>
          }
          actions={
            <>
              <Show when={false}>help</Show>
              <Show when={false}>tip</Show>
            </>
          }
        />
      </div>
    ));
    expect(rect(part("creator-row")).height).toBe(rect(part("avatar")).height);
    expect(part("avatar").textContent).toBe("M");
  });

  it("C6 without an avatar the name's first letter stands, unspoken", () => {
    render(() => <Row width={328} name="mira" />);
    const letter = part("avatar-fallback");
    expect(letter.textContent).toBe("M");
    expect(letter.getAttribute("aria-hidden")).toBe("true");
  });
});
