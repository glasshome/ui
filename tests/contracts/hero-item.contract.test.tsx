import { cleanup, render } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { LONG_NAME } from "../../dev/catalog-pictures";
import { runSteps } from "../../dev/harness/steps";
import type { Step } from "../../dev/harness/types";
import { CatalogItemSkeleton, HeroItem } from "../../src/solid";
import { input } from "../harness/input";
import { mountScenario, settle } from "../harness/mount";

afterEach(cleanup);

function part(name: string): HTMLElement {
  const found = document.querySelector<HTMLElement>(`[data-slot="${name}"]`);
  if (!found) throw new Error(`no ${name}`);
  return found;
}

const rect = (name: string) => part(name).getBoundingClientRect();
const icon = () => document.querySelector('[data-slot="hero-item-icon"]');

describe("HeroItem contract", () => {
  it("C1 the hero is one button named by its name and described by its line", async () => {
    await mountScenario("HeroItem", "featured");
    const run = (...steps: Step[]) => runSteps(() => [document], steps, input, settle);
    const out = () => document.querySelector("[data-out]")?.textContent;
    const button = page.getByRole("button", { name: "Weather", exact: true });
    await expect.element(button).toHaveAccessibleDescription(/The sky outside, hour by hour/);
    expect(part("hero-item").querySelectorAll("button, a, input, [tabindex]")).toHaveLength(1);
    await run({ press: { role: "button", name: "Weather" } });
    expect(out()).toBe("Weather");
    await run({ press: { role: "button", name: "Record player" } }, { key: "Enter" });
    expect(out()).toBe("Record player");
  });

  it("C2 keyboard focus rings the hero, inside its own box", async () => {
    render(() => <HeroItem name="Clock" icon="lucide:clock" line="The time" onOpen={() => {}} />);
    await userEvent.keyboard("{Tab}");
    await settle();
    expect(document.activeElement).toBe(part("hero-item-button"));
    const ring = getComputedStyle(part("hero-item-button"));
    expect(ring.outlineStyle).toBe("solid");
    const width = Number.parseFloat(ring.outlineWidth);
    expect(width).toBeGreaterThanOrEqual(2);
    expect(Number.parseFloat(ring.outlineOffset)).toBeLessThanOrEqual(-width);
  });

  it("C3 the icon stands in for a picture that failed or was never there", async () => {
    render(() => (
      <HeroItem
        name="Clock"
        icon="lucide:clock"
        line="The time"
        picture={<img src="data:image/png;base64,AA==" alt="" />}
        onOpen={() => {}}
      />
    ));
    await expect.poll(icon).not.toBeNull();
    cleanup();
    render(() => <HeroItem name="Clock" icon="lucide:clock" line="The time" onOpen={() => {}} />);
    expect(icon()).not.toBeNull();
  });

  it("C4 a 60 character name takes two lines and stays inside the hero", () => {
    render(() => (
      <div style={{ width: "300px" }}>
        <HeroItem
          name={LONG_NAME}
          icon="lucide:clock"
          line={LONG_NAME}
          badge="PRO"
          onOpen={() => {}}
        />
      </div>
    ));
    const name = part("hero-item-name");
    const line = Number.parseFloat(getComputedStyle(name).lineHeight);
    expect(Math.round(name.clientHeight / line)).toBe(2);
    const [hero, words, under] = [
      rect("hero-item"),
      rect("hero-item-name"),
      rect("hero-item-line"),
    ];
    expect(words.top).toBeGreaterThan(hero.top);
    expect(words.right).toBeLessThan(hero.right - 8);
    expect(under.bottom).toBeLessThan(hero.bottom - 8);
  });

  it("C5 the skeleton has the hero's exact height", () => {
    for (const width of [306, 420]) {
      render(() => (
        <div style={{ width: `${width}px`, "container-type": "inline-size" }}>
          <HeroItem name="Clock" icon="lucide:clock" line="The time" onOpen={() => {}} />
          <CatalogItemSkeleton shape="hero" />
        </div>
      ));
      expect(rect("catalog-item-skeleton").height).toBe(rect("hero-item").height);
      cleanup();
    }
  });
});
