import { cleanup, render, screen } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";
import { press } from "../press.js";
import { PreviewTile, PreviewTileGroup } from "../../src/solid/preview-tile.js";

afterEach(cleanup);

const NAMES = ["Dawn", "Dusk", "Sea", "Moss", "Ash", "Ember", "Night"];

function Dots() {
  const [value, setValue] = createSignal<string | null>("Dusk");
  return (
    <div style={{ width: "320px" }}>
      <PreviewTileGroup columns={6} aria-label="Pictures" value={value()} onChange={setValue}>
        {NAMES.map((name) => (
          <PreviewTile value={name} label={name} shape="dot" caption={false}>
            <div />
          </PreviewTile>
        ))}
      </PreviewTileGroup>
      <output data-testid="picked">{value()}</output>
    </div>
  );
}

const labelOf = (name: string) => {
  const label = screen
    .getByRole("radio", { name })
    .closest('[data-slot="preview-tile"]')
    ?.querySelector<HTMLElement>('[data-slot="radio-group-item-label"]');
  if (!label) throw new Error(`no label for ${name}`);
  return label;
};

describe("PreviewTile dot", () => {
  it("draws a round picture of at most 36 px inside a 44 px press target", () => {
    render(() => <Dots />);
    const label = labelOf("Sea");
    const face = label.querySelector<HTMLElement>('[data-slot="preview-tile-face"]');
    if (!face) throw new Error("no face");
    const target = label.getBoundingClientRect();
    expect(target.height).toBeGreaterThanOrEqual(44);
    expect(face.getBoundingClientRect().width).toBeLessThanOrEqual(36);
    expect(getComputedStyle(face).borderRadius).not.toBe("0px");
  });

  it("a press on the target's edge, outside the picture, picks it", async () => {
    render(() => <Dots />);
    const label = labelOf("Moss");
    const box = label.getBoundingClientRect();
    await press(label, { position: { x: box.width / 2, y: 1 } });
    expect(screen.getByTestId("picked").textContent).toBe("Moss");
  });
});
