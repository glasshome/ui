import { cleanup, render, screen } from "@solidjs/testing-library";
import { createSignal, flush, For } from "solid-js";
import { afterEach, describe, expect, expectTypeOf, it } from "vitest";
import { AMBIENT_SCENE_IDS } from "../../src/index.js";
import { growDrift } from "../../src/lib/snow-drift.js";
import { AmbientScene } from "../../src/solid/index.js";
import { input } from "../harness/input";

afterEach(cleanup);

const CAPS = { far: 8, mid: 8, near: 7 };

const layersIn = (root: ParentNode) => [
  ...root.querySelectorAll<HTMLElement>('[data-slot="ambient-scene-layer"]'),
];
const flakesOn = (layer: HTMLElement) =>
  getComputedStyle(layer).backgroundImage.match(/radial-gradient\(/g)?.length ?? 0;
const perTile = (root: ParentNode) =>
  Object.fromEntries(layersIn(root).map((layer) => [layer.dataset.depth, flakesOn(layer)]));
const tileOf = (layer: HTMLElement) => {
  const [width = 0, height = 0] = getComputedStyle(layer).backgroundSize.split(" ").map(parseFloat);
  return { width, height };
};

function Wall(props: {
  intensity?: number;
  width?: number;
  height?: number;
  swatch?: boolean;
  onPress?: () => void;
}) {
  return (
    <div
      data-testid="wall"
      style={{
        position: "relative",
        width: `${props.width ?? 320}px`,
        height: `${props.height ?? 240}px`,
      }}
    >
      <button type="button" style={{ width: "100%", height: "100%" }} onClick={props.onPress}>
        Hallway light
      </button>
      <AmbientScene scene="snow" intensity={props.intensity} swatch={props.swatch} />
    </div>
  );
}

describe("AmbientScene", () => {
  it("draws three layers whose tiles carry flakes by the intensity, never past their caps", () => {
    const [intensity, setIntensity] = createSignal<number>();
    render(() => <Wall intensity={intensity()} />);
    expect(perTile(document)).toEqual({ far: 5, mid: 5, near: 4 });
    for (const [value, counts] of [
      [0, { far: 0, mid: 0, near: 0 }],
      [0.25, { far: 2, mid: 2, near: 2 }],
      [1, CAPS],
      [4, CAPS],
      [-1, { far: 0, mid: 0, near: 0 }],
    ] as const) {
      setIntensity(value);
      flush();
      expect(perTile(document), `intensity ${value}`).toEqual(counts);
    }
  });

  it("raising the intensity keeps every layer and every flake already falling", () => {
    const [intensity, setIntensity] = createSignal(0.25);
    render(() => <Wall intensity={intensity()} />);
    const layers = layersIn(document);
    const light = layers.map((layer) => getComputedStyle(layer).backgroundImage);
    setIntensity(1);
    flush();
    expect(layersIn(document)).toEqual(layers);
    layers.forEach((layer, i) => {
      expect(getComputedStyle(layer).backgroundImage.startsWith(`${light[i]}, `)).toBe(true);
    });
  });

  it("the same props lay the same flakes out twice, each flake its own", () => {
    render(() => (
      <>
        <Wall intensity={0.8} />
        <Wall intensity={0.8} />
      </>
    ));
    const [first, second] = screen
      .getAllByTestId("wall")
      .map((wall) => layersIn(wall).map((layer) => getComputedStyle(layer).backgroundImage));
    expect(first).toHaveLength(3);
    expect(second).toEqual(first);
    for (const image of first ?? []) {
      const flakes = image.split(/,\s*(?=radial-gradient\()/);
      expect(new Set(flakes).size).toBe(flakes.length);
    }
  });

  it("a card and a dashboard share each tile, so the snow per square of screen is the same, and a full dashboard carries a snowfall", () => {
    render(() => (
      <>
        <Wall intensity={1} width={320} height={200} />
        <Wall intensity={1} width={1440} height={900} />
      </>
    ));
    const [card, dashboard] = screen.getAllByTestId("wall").map(layersIn);
    const look = (layer: HTMLElement) => [
      getComputedStyle(layer).backgroundImage,
      getComputedStyle(layer).backgroundSize,
    ];
    expect(card?.map(look)).toEqual(dashboard?.map(look));
    const flakes = (dashboard ?? []).reduce((sum, layer) => {
      const tile = tileOf(layer);
      return sum + (flakesOn(layer) * (1440 * 900)) / (tile.width * tile.height);
    }, 0);
    expect(flakes).toBeGreaterThan(150);
    expect(flakes).toBeLessThan(250);
  });

  it("a swatch packs each tile four times tighter each way, so a thumbnail carries a snowfall", () => {
    render(() => (
      <>
        <Wall intensity={1} width={105} height={65} />
        <Wall intensity={1} width={105} height={65} swatch />
      </>
    ));
    const [full, swatch] = screen.getAllByTestId("wall").map(layersIn);
    const flakesIn = (layers: HTMLElement[] = []) =>
      layers.reduce((sum, layer) => {
        const tile = tileOf(layer);
        return sum + (flakesOn(layer) * (105 * 65)) / (tile.width * tile.height);
      }, 0);
    swatch?.forEach((layer, i) => {
      const whole = full?.[i];
      if (!whole) throw new Error("no full layer");
      expect(tileOf(layer).width * 4).toBeCloseTo(tileOf(whole).width);
      expect(tileOf(layer).height * 4).toBeCloseTo(tileOf(whole).height);
    });
    expect(flakesIn(full)).toBeLessThan(2);
    expect(flakesIn(swatch)).toBeGreaterThan(12);
  });

  it("a pane plane lays snow along the pane's top edge, as wide as the pane, and falls none", async () => {
    const [width, setWidth] = createSignal(300);
    render(() => (
      <div
        data-testid="pane"
        style={{ position: "relative", width: `${width()}px`, height: "160px" }}
      >
        <AmbientScene scene="snow" intensity={1} plane="pane" seed={7} />
      </div>
    ));
    const pane = screen.getByTestId("pane");
    const drift = () =>
      pane.querySelector<SVGSVGElement>('[data-slot="ambient-scene-drift"] > svg');
    await expect.poll(() => drift()?.getAttribute("width")).toBe("300");
    expect(layersIn(document)).toEqual([]);
    const box = drift()?.getBoundingClientRect();
    expect(box?.top).toBeLessThan(pane.getBoundingClientRect().top);
    setWidth(420);
    flush();
    await expect.poll(() => drift()?.getAttribute("width")).toBe("420");
  });

  it("a pane plane's snow follows the pane's corner round, and redraws when the corner changes", async () => {
    const [radius, setRadius] = createSignal<string>();
    render(() => (
      <div data-testid="pane" style={{ position: "relative", width: "300px", height: "160px" }}>
        <AmbientScene scene="snow" intensity={1} plane="pane" seed={7} radius={radius()} />
      </div>
    ));
    const crest = () =>
      screen.getByTestId("pane").querySelector('[data-part="crest"]')?.getAttribute("d");
    await expect.poll(() => crest()).toBe(growDrift(300, 0, 7)?.crest);
    setRadius("28px");
    flush();
    await expect.poll(() => crest()).toBe(growDrift(300, 28, 7)?.crest);
  });

  it("each seed lays its own drift, and the same seed lays the same drift again", async () => {
    const panes = [1, 2, 3, 4, 5, 6, 1];
    render(() => (
      <For each={panes}>
        {(seed) => (
          <div data-testid="pane" style={{ position: "relative", width: "300px", height: "160px" }}>
            <AmbientScene scene="snow" intensity={1} plane="pane" seed={seed} />
          </div>
        )}
      </For>
    ));
    const crests = () =>
      screen
        .getAllByTestId("pane")
        .map((pane) => pane.querySelector('[data-part="crest"]')?.getAttribute("d"));
    await expect.poll(() => crests().every(Boolean)).toBe(true);
    const looks = crests();
    expect(looks[6]).toBe(looks[0]);
    expect(new Set(looks.slice(0, 6)).size).toBe(6);
  });

  it("a pane plane's drift shades its lumps inside the snow's own outline", async () => {
    render(() => (
      <div data-testid="pane" style={{ position: "relative", width: "300px", height: "160px" }}>
        <AmbientScene scene="snow" intensity={1} plane="pane" seed={7} />
      </div>
    ));
    const drift = growDrift(300, 0, 7);
    const lumps = () => [
      ...screen.getByTestId("pane").querySelectorAll('[data-part="bulges"], [data-part="pockets"]'),
    ];
    await expect.poll(() => lumps().length).toBe(2);
    expect(lumps().map((part) => part.getAttribute("d"))).toEqual([drift?.pockets, drift?.bulges]);
    for (const part of lumps()) {
      const clip = part.closest("[clip-path]")?.getAttribute("clip-path");
      const outline = document.getElementById(clip?.match(/^url\(#(.+)\)$/)?.[1] ?? "");
      expect(outline?.querySelector("path")?.getAttribute("d")).toBe(drift?.body);
    }
  });

  it("the layer fills its parent, hidden from assistive technology, and a press reaches the content beneath", async () => {
    let presses = 0;
    render(() => <Wall intensity={1} onPress={() => (presses += 1)} />);
    const layer = screen
      .getByTestId("wall")
      .querySelector<HTMLElement>('[data-slot="ambient-scene"]');
    if (!layer) throw new Error("no ambient layer");
    expect(layer.getAttribute("aria-hidden")).toBe("true");
    expect(layer.getBoundingClientRect().toJSON()).toEqual(
      screen.getByTestId("wall").getBoundingClientRect().toJSON(),
    );
    await input.press(layer);
    expect(presses).toBe(1);
  });

  it("draws every scene id the root names, and takes no other", () => {
    const unknown = () => (
      // @ts-expect-error "rain" is no ambient scene
      <AmbientScene scene="rain" />
    );
    expectTypeOf(unknown).toBeFunction();
    render(() => (
      <For each={AMBIENT_SCENE_IDS}>
        {(scene) => (
          <div data-testid="scene" style={{ position: "relative", height: "80px" }}>
            <AmbientScene scene={scene} />
          </div>
        )}
      </For>
    ));
    const drawn = screen.getAllByTestId("scene").map((box) => layersIn(box).map(flakesOn));
    expect(drawn).toHaveLength(AMBIENT_SCENE_IDS.length);
    for (const layers of drawn) {
      expect(layers.length).toBeGreaterThan(0);
      for (const count of layers) expect(count).toBeGreaterThan(0);
    }
  });
});
