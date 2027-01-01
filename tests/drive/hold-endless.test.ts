import { afterEach, describe, expect, it } from "vitest";
import { HOLD_ENDLESS, holdEndless } from "../../dev/drive/hold-endless";

const FADE: Keyframe[] = [{ opacity: 1 }, { opacity: 0.5 }];

function box(parent: HTMLElement = document.body): HTMLElement {
  const el = document.createElement("div");
  parent.append(el);
  return el;
}

afterEach(() => {
  for (const a of document.getAnimations()) a.cancel();
  for (const el of document.body.querySelectorAll("[data-hold-fixture]")) el.remove();
});

const fixture = (attrs: Record<string, string> = {}) => {
  const root = box();
  root.dataset.holdFixture = "";
  for (const [name, value] of Object.entries(attrs)) root.setAttribute(name, value);
  return root;
};

describe("holdEndless", () => {
  it("holds a running endless animation at its frame once it has started", async () => {
    const endless = box(fixture()).animate(FADE, { duration: 1000, iterations: Infinity });
    const held = await holdEndless([endless]);
    expect(held).toEqual([endless]);
    expect(endless.playState).toBe("paused");
    expect(endless.pending).toBe(false);
  });

  it("leaves a finite animation running, since the drive draws it to its end", async () => {
    const finite = box(fixture()).animate(FADE, { duration: 1000, iterations: 3 });
    expect(await holdEndless([finite])).toEqual([]);
    expect(finite.playState).toBe("running");
  });

  it("leaves an endless animation inside a dormant layer alone, since its promises never settle", async () => {
    const dormant = box(fixture({ "data-dormant": "" })).animate(FADE, {
      duration: 1000,
      iterations: Infinity,
    });
    expect(await holdEndless([dormant])).toEqual([]);
    expect(dormant.playState).toBe("running");
  });

  it("runs as source with nothing from its module, the way the drive passes it into the page", async () => {
    const endless = box(fixture()).animate(FADE, { duration: 1000, iterations: Infinity });
    // oxlint-disable-next-line no-implied-eval -- the drive hands the page this source; the test runs the same source
    const asSource = new Function(`return (${HOLD_ENDLESS})`)() as typeof holdEndless;
    expect(await asSource([endless])).toEqual([endless]);
    expect(endless.playState).toBe("paused");
  });
});
