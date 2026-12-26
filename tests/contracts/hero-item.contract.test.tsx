import { cleanup, render } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { LONG_NAME } from "../../dev/catalog-pictures";
import { runSteps } from "../../dev/harness/steps";
import type { Step } from "../../dev/harness/types";
import { CatalogItemSkeleton, HeroItem } from "../../src/solid";
import { contrast, painted } from "../harness/contrast";
import { input } from "../harness/input";
import { mountScenario, settle } from "../harness/mount";

afterEach(cleanup);

function part(name: string): HTMLElement {
  const found = document.querySelector<HTMLElement>(`[data-slot="${name}"]`);
  if (!found) throw new Error(`no ${name}`);
  return found;
}

const rect = (name: string) => part(name).getBoundingClientRect();
const icons = () => part("hero-item").querySelectorAll("svg");
const WHITE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='9'%3E%3Crect width='16' height='9' fill='white'/%3E%3C/svg%3E";

/** The pixels a page drew inside `box`, one per CSS pixel of height, `x` from the viewport's left. */
async function column(x: number, box: DOMRect): Promise<[number, number, number][]> {
  const hero = part("hero-item");
  const base64 = await page.screenshot({ element: hero, save: false });
  const shot = new Image();
  shot.src = `data:image/png;base64,${base64}`;
  await shot.decode();
  const canvas = document.createElement("canvas");
  canvas.width = shot.width;
  canvas.height = shot.height;
  const pen = canvas.getContext("2d");
  if (!pen) throw new Error("no 2d canvas");
  pen.drawImage(shot, 0, 0);
  const frame = hero.getBoundingClientRect();
  const scale = shot.width / frame.width;
  return Array.from({ length: Math.floor(box.height) }, (_, row) => {
    const [r = 0, g = 0, b = 0] = pen.getImageData(
      Math.round((x - frame.left) * scale),
      Math.round((box.top - frame.top + row + 0.5) * scale),
      1,
      1,
    ).data;
    return [r, g, b];
  });
}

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

  it("C3 a hero shows its icon once, and leaves its ground bare where the picture failed or is missing", async () => {
    const [src, setSrc] = createSignal("data:image/png;base64,AA==");
    render(() => (
      <HeroItem
        name="Clock"
        icon="lucide:clock"
        line="The time"
        picture={<img src={src()} alt="" />}
        onOpen={() => {}}
      />
    ));
    const shown = () => getComputedStyle(part("hero-item-drawing")).visibility;
    await expect.poll(shown).toBe("hidden");
    expect(icons()).toHaveLength(1);
    setSrc(WHITE);
    await expect.poll(shown).toBe("visible");
    cleanup();
    render(() => <HeroItem name="Clock" icon="lucide:clock" line="The time" onOpen={() => {}} />);
    expect(icons()).toHaveLength(1);
  });

  it("C4 a 60 character name takes two lines and stays inside the hero", () => {
    render(() => (
      <div style={{ width: "300px" }}>
        <HeroItem
          name={LONG_NAME}
          icon="lucide:clock"
          line={LONG_NAME}
          badge="Pro"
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

  for (const theme of ["light", "dark"]) {
    it(`C6 name and line read over a white wallpaper, ${theme}`, async () => {
      document.documentElement.classList.toggle("dark", theme === "dark");
      for (const name of ["Clock", LONG_NAME]) {
        render(() => (
          <div style={{ width: "306px" }}>
            <HeroItem
              name={name}
              icon="lucide:clock"
              line="The time"
              by="by mira"
              wallpaper={<img src={WHITE} alt="" />}
              onOpen={() => {}}
            />
          </div>
        ));
        await settle();
        for (const slot of ["hero-item-name", "hero-item-line", "hero-item-by"]) {
          const [box, color] = [rect(slot), getComputedStyle(part(slot)).color];
          const beside = await column(box.right + 6, box);
          const worst = Math.min(
            ...beside.map((rgb) => {
              const ground = `rgb(${rgb.join(" ")})`;
              return contrast(painted(ground, color), painted(ground));
            }),
          );
          expect(worst, `${slot} of ${name}`).toBeGreaterThanOrEqual(4.5);
        }
        cleanup();
      }
    });
  }

  it("C7 the ring has a dark line inside its white one", async () => {
    render(() => <HeroItem name="Clock" icon="lucide:clock" onOpen={() => {}} />);
    await userEvent.keyboard("{Tab}");
    await settle();
    const ring = getComputedStyle(part("hero-item-button"));
    const [, color = "", spread = ""] =
      /((?:rgb|oklab|oklch|color)a?\([^)]*\)) 0px 0px 0px (\d+)px inset/.exec(ring.boxShadow) ?? [];
    expect(Number(spread)).toBeGreaterThan(Number.parseFloat(ring.outlineWidth));
    expect(contrast(painted(ring.outlineColor), painted("white", color))).toBeGreaterThanOrEqual(3);
  });

  it("C8 the foot neither dims nor covers the picture, however small the hero and long its words", async () => {
    for (const [name, by] of [
      ["Clock", undefined],
      [LONG_NAME, "by mira"],
    ] as const) {
      render(() => (
        <div style={{ width: "640px", "container-type": "inline-size" }}>
          <div style={{ width: "284px" }}>
            <HeroItem
              name={name}
              icon="lucide:clock"
              line="The time"
              by={by}
              picture={<img src={WHITE} width="16" height="9" alt="" />}
              onOpen={() => {}}
            />
          </div>
        </div>
      ));
      await settle();
      const picture = rect("hero-item-picture");
      expect(picture.height).toBeGreaterThan(24);
      expect(picture.bottom).toBeLessThanOrEqual(rect("hero-item-name").top);
      const drawn = await column(picture.left + picture.width / 2, picture);
      expect(drawn.at(-3), name).toEqual([255, 255, 255]);
      cleanup();
    }
  });

  it("C9 without a wallpaper or a picture the hero stands on its hue", async () => {
    const grounds: string[] = [];
    for (const hue of [42, 262]) {
      render(() => <HeroItem name="Clock" icon="lucide:clock" hue={hue} onOpen={() => {}} />);
      await settle();
      const hero = part("hero-item");
      expect(hero.querySelector('[data-slot="hero-item-wallpaper"], img')).toBeNull();
      const [top] = await column(
        rect("hero-item").left + 40,
        new DOMRect(0, rect("hero-item").top + 20, 1, 1),
      );
      const ground = `rgb(${top?.join(" ")})`;
      expect(painted(ground)).toEqual(painted(getComputedStyle(hero).backgroundColor));
      expect(contrast(painted(ground), painted("white"))).toBeGreaterThanOrEqual(4.5);
      grounds.push(ground);
      cleanup();
    }
    expect(grounds[0]).not.toBe(grounds[1]);
  });
});
