import { cleanup, render } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import { LONG_NAME } from "../../dev/catalog-pictures";
import { InfoStrip, type InfoStripProps } from "../../src/solid";
import { mountScenario, settle } from "../harness/mount";

afterEach(cleanup);

const rect = (el: Element) => el.getBoundingClientRect();
const items = () => [...document.querySelectorAll<HTMLElement>('[data-slot="info-strip-item"]')];
function strip(): HTMLElement {
  const found = document.querySelector<HTMLElement>('[data-slot="info-strip"]');
  if (!found) throw new Error("no strip");
  return found;
}
const Strip = (props: InfoStripProps & { width: number }) => (
  <div style={{ width: `${props.width}px` }}>
    <InfoStrip items={props.items} />
  </div>
);
const FIVE = [
  { label: "Geliebt von", value: "944 Haushalten" },
  { label: "Installiert", value: "4.500 Mal" },
  { label: "Größen", value: "2×2 bis 4×4" },
  { label: "Download", value: "77 KB" },
  { label: "Aktualisiert", value: "vor 3 Tagen" },
];

describe("InfoStrip contract", () => {
  it("C1 each label is a term and its value the definition after it", async () => {
    await mountScenario("InfoStrip", "facts");
    const read = (role: "term" | "definition") =>
      page
        .getByRole(role)
        .elements()
        .map((el) => el.textContent);
    expect(read("term")).toEqual(["Loved by", "Installed", "Sizes", "Download"]);
    expect(read("definition")).toEqual(["944 homes", "4.5k times", "2×2 to 4×4", "77 KB"]);
  });

  it("C2 an empty value leaves its item out, and only empty values draw nothing", () => {
    render(() => (
      <Strip
        width={390}
        items={[
          { label: "Sizes", value: "2×2" },
          { label: "Loved by", value: " " },
        ]}
      />
    ));
    expect(items().map((el) => el.textContent)).toEqual(["Sizes2×2"]);
    cleanup();
    const { container } = render(() => <InfoStrip items={[{ label: "Sizes", value: "" }]} />);
    expect(container.textContent).toBe("");
    expect(container.childElementCount).toBe(0);
  });

  it("C3 under 40rem a long strip scrolls by itself to its last item", async () => {
    render(() => <Strip width={328} items={FIVE} />);
    await settle();
    const row = strip();
    expect(row.scrollWidth).toBeGreaterThan(row.clientWidth);
    expect(rect(row).width).toBeLessThanOrEqual(328);
    row.scrollLeft = row.scrollWidth;
    await settle();
    const last = items().at(-1);
    if (!last) throw new Error("no items");
    expect(rect(last).right).toBeLessThanOrEqual(rect(row).right + 1);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  });

  it("C4 from 40rem everything stands in view", async () => {
    render(() => <Strip width={640} items={FIVE} />);
    await settle();
    const row = strip();
    expect(getComputedStyle(row).overflowX).toBe("visible");
    for (const item of items()) expect(rect(item).right).toBeLessThanOrEqual(rect(row).right);
  });

  it("C5 a long label or value keeps one line", async () => {
    render(() => <Strip width={328} items={[{ label: LONG_NAME, value: LONG_NAME }]} />);
    await settle();
    for (const el of document.querySelectorAll<HTMLElement>('[role="term"], [role="definition"]')) {
      expect(el.scrollWidth).toBeGreaterThan(el.clientWidth);
      expect(rect(el).height).toBeLessThan(2 * Number.parseFloat(getComputedStyle(el).fontSize));
    }
  });

  it("C6 the items draw no border, shadow or fill", async () => {
    await mountScenario("InfoStrip", "facts");
    for (const item of items()) {
      const drawn = getComputedStyle(item);
      expect(drawn.borderInlineStartWidth).toBe("0px");
      expect(drawn.borderInlineEndWidth).toBe("0px");
      expect(drawn.boxShadow).toBe("none");
      expect(drawn.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    }
  });
});
