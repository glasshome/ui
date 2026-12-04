import { cleanup, render, screen } from "@solidjs/testing-library";
import { createSignal, For } from "solid-js";
import { afterEach, describe, expect, expectTypeOf, it } from "vitest";
import { AMBIENT_SCENE_IDS } from "../../src/index.js";
import { AmbientScene } from "../../src/solid/index.js";
import { input } from "../harness/input";

afterEach(cleanup);

const CAP = 60;

const flakesIn = (root: ParentNode) => [
  ...root.querySelectorAll<HTMLElement>('[data-slot="ambient-scene-flake"]'),
];
const layout = (root: ParentNode) => flakesIn(root).map((flake) => flake.getAttribute("style"));

function Wall(props: { intensity?: number; onPress?: () => void }) {
  return (
    <div data-testid="wall" style={{ position: "relative", width: "320px", height: "240px" }}>
      <button type="button" style={{ width: "100%", height: "100%" }} onClick={props.onPress}>
        Hallway light
      </button>
      <AmbientScene scene="snow" intensity={props.intensity} />
    </div>
  );
}

describe("AmbientScene", () => {
  it("the flake count follows the intensity and never passes the cap", () => {
    const [intensity, setIntensity] = createSignal<number>();
    render(() => <Wall intensity={intensity()} />);
    expect(flakesIn(document)).toHaveLength(36);
    for (const [value, count] of [
      [0, 0],
      [0.25, 15],
      [1, CAP],
      [4, CAP],
      [-1, 0],
    ] as const) {
      setIntensity(value);
      expect(flakesIn(document), `intensity ${value}`).toHaveLength(count);
    }
  });

  it("raising the intensity adds flakes and keeps every flake already falling", () => {
    const [intensity, setIntensity] = createSignal(0.25);
    render(() => <Wall intensity={intensity()} />);
    const light = flakesIn(document);
    setIntensity(1);
    expect(flakesIn(document).slice(0, light.length)).toEqual(light);
  });

  it("the same props lay the same flakes out twice, each flake its own", () => {
    render(() => (
      <>
        <Wall intensity={0.8} />
        <Wall intensity={0.8} />
      </>
    ));
    const [first, second] = screen.getAllByTestId("wall").map(layout);
    expect(first).toHaveLength(48);
    expect(second).toEqual(first);
    expect(new Set(first).size).toBe(first?.length);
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
    const drawn = screen
      .getAllByTestId("scene")
      .map((box) => box.querySelector('[data-slot="ambient-scene"]')?.childElementCount ?? 0);
    expect(drawn).toHaveLength(AMBIENT_SCENE_IDS.length);
    for (const count of drawn) expect(count).toBeGreaterThan(0);
  });
});
