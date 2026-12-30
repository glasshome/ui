import { cleanup, render } from "@solidjs/testing-library";
import { afterEach, expect, it } from "vitest";
import { PAGE_TITLE } from "../../src/lib/page-classes.js";

afterEach(cleanup);

const titleIn = (width: number) => {
  const { container } = render(() => (
    <div class="@container/title" style={{ width: `${width}px` }}>
      <h1 class={PAGE_TITLE}>Einstellungen</h1>
    </div>
  ));
  const title = container.querySelector("h1");
  if (!title) throw new Error("no title");
  return title;
};

it.each([
  { width: 160, size: 24 },
  { width: 185, size: 28 },
  { width: 320, size: 32 },
])("a page title $width px wide keeps a long word whole at $size px", ({ width, size }) => {
  const title = titleIn(width);
  expect(getComputedStyle(title).fontSize).toBe(`${size}px`);
  expect(title.getBoundingClientRect().height).toBeLessThan(size * 1.5);
});
