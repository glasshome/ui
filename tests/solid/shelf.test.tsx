/* Shelf and a page's grid stand on the same columns, and a page's side padding is the shelf's to scroll through. */
import { cleanup, render, screen } from "@solidjs/testing-library";
import { For } from "solid-js";
import { afterEach, describe, expect, it, onTestFinished } from "vitest";
import { CATALOG_COLUMNS } from "../../src";
import { CatalogItem, Shelf } from "../../src/solid";
import { setViewportWidth } from "../viewport";

afterEach(cleanup);

const NAMES = ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"];
const Items = () => (
  <For each={NAMES}>
    {(name) => <CatalogItem name={name} icon="lucide:clock" onOpen={() => {}} />}
  </For>
);
const boxes = () =>
  NAMES.map((name) => screen.getByRole("button", { name }).getBoundingClientRect());

async function perRow(width: number) {
  render(() => (
    <div style={{ width: `${width}px`, "container-type": "inline-size" }}>
      <div class={CATALOG_COLUMNS}>
        <Items />
      </div>
    </div>
  ));
  const [first, ...rest] = boxes();
  cleanup();
  return 1 + rest.filter((box) => box.top === first?.top).length;
}

describe("the catalog's columns", () => {
  it("are two, four and five by the container's width", async () => {
    await setViewportWidth(1400);
    onTestFinished(() => setViewportWidth(1024));
    expect(await perRow(358)).toBe(2);
    expect(await perRow(640)).toBe(4);
    expect(await perRow(1152)).toBe(5);
  });

  it("run a shelf out to the page's edge while its items start on the title's", () => {
    render(() => (
      <div
        data-testid="page"
        style={{ width: "390px", padding: "0 16px", "--shelf-bleed": "16px" }}
      >
        <Shelf title="For your lights">
          <Items />
        </Shelf>
      </div>
    ));
    const page = screen.getByTestId("page").getBoundingClientRect();
    const track = document.querySelector('[data-slot="shelf-track"]')?.getBoundingClientRect();
    expect(track?.left).toBe(page.left);
    expect(track?.right).toBe(page.right);
    const title = screen.getByRole("heading").getBoundingClientRect();
    const [first, second, third] = boxes();
    expect(first?.left).toBe(title.left);
    expect(second?.right).toBeLessThan(page.right);
    expect(third?.left).toBeLessThan(page.right);
  });
});
