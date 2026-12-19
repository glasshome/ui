/* A batch landing redraws only the icons it answered. Under Trusted Types every
 * redraw rewrites the svg body, so an icon woken for nothing costs a DOM write. */
import { cleanup, render } from "@solidjs/testing-library";
import { afterEach, expect, it, vi } from "vitest";
import { Icon, provideIcons } from "../../src/solid/icon.js";
import { useFakeTime } from "../../src/testing/index.js";

const PLUS = { body: "<path d='plus'/>", width: 24, height: 24 };
const CCTV = { body: "<path d='cctv'/>", width: 24, height: 24 };

afterEach(() => {
  cleanup();
  provideIcons({ bundled: {} });
});

it("draws a loaded icon without redrawing the ones already drawn", async () => {
  useFakeTime();
  let answer = (_: Record<string, typeof CCTV>) => {};
  provideIcons({
    bundled: { "lucide:plus": PLUS },
    load: () => new Promise((resolve) => (answer = resolve)),
  });
  const { container } = render(() => (
    <>
      <Icon icon="lucide:plus" />
      <Icon icon="mdi:cctv" />
    </>
  ));
  await vi.advanceTimersByTimeAsync(0);
  const [plus, cctv] = [...container.querySelectorAll("svg")];
  let redrawn = 0;
  new MutationObserver((records) => (redrawn += records.length)).observe(plus as Element, {
    childList: true,
  });
  answer({ "mdi:cctv": CCTV });
  await vi.advanceTimersByTimeAsync(0);
  expect(cctv?.innerHTML).toContain("cctv");
  expect(redrawn).toBe(0);
});

it("asks again for an icon whose batch failed, the next time an Icon names it", async () => {
  useFakeTime();
  let calls = 0;
  provideIcons({
    bundled: {},
    load: () => {
      calls += 1;
      return calls === 1
        ? Promise.reject(new Error("offline"))
        : Promise.resolve({ "mdi:cctv": CCTV });
    },
  });
  render(() => <Icon icon="mdi:cctv" />);
  await vi.advanceTimersByTimeAsync(0);
  const { container } = render(() => <Icon icon="mdi:cctv" />);
  await vi.advanceTimersByTimeAsync(0);
  expect(calls).toBe(2);
  expect(container.querySelector("svg")?.innerHTML).toContain("cctv");
});
