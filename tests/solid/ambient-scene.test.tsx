import { cleanup, render, screen } from "@solidjs/testing-library";
import { createSignal, flush, For } from "solid-js";
import { afterEach, describe, expect, expectTypeOf, it } from "vitest";
import { AMBIENT_SCENE_IDS } from "../../src/index.js";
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

  it("a pane plane frosts the four corners, falls no snow, and frosts more the heavier the snow", () => {
    const [intensity, setIntensity] = createSignal(1);
    render(() => (
      <div style={{ position: "relative", width: "300px", height: "160px" }}>
        <AmbientScene scene="snow" intensity={intensity()} plane="pane" />
      </div>
    ));
    const frost = document.querySelector<HTMLElement>('[data-slot="ambient-scene-frost"]');
    if (!frost) throw new Error("no frost");
    expect(layersIn(document)).toEqual([]);
    const corners = [...frost.querySelectorAll<HTMLElement>("[data-corner]")];
    expect(corners.map((corner) => corner.dataset.corner).slice(0, 2)).toEqual(["bl", "br"]);
    expect(corners.length).toBeGreaterThanOrEqual(3);
    for (const corner of corners) {
      expect(getComputedStyle(corner).backgroundImage).toMatch(/^url\("data:image\/svg\+xml/);
    }
    const heavy = Number(getComputedStyle(frost).opacity);
    setIntensity(0.35);
    flush();
    const light = Number(getComputedStyle(frost).opacity);
    expect(heavy).toBeGreaterThan(0);
    expect(heavy).toBeLessThanOrEqual(0.5);
    expect(light).toBeLessThan(heavy);
  });

  it("each seed grows its own frost, and the same seed grows the same frost again", () => {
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
    const looks = screen.getAllByTestId("pane").map((pane) =>
      [...pane.querySelectorAll<HTMLElement>("[data-corner]")]
        .map((corner) => {
          const style = getComputedStyle(corner);
          return `${corner.dataset.corner} ${style.width} ${style.opacity} ${style.backgroundImage.length}`;
        })
        .join("|"),
    );
    expect(looks[6]).toBe(looks[0]);
    expect(new Set(looks.slice(0, 6)).size).toBe(6);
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
