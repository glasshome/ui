import { cleanup, render, screen } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";
import { press } from "../press.js";
import { PreviewTile, PreviewTileGroup } from "../../src/solid/preview-tile.js";

afterEach(cleanup);

const NAMES = ["Dawn", "Dusk", "Sea", "Moss", "Ash", "Ember", "Night"];

function Pictures() {
  const [value, setValue] = createSignal<string | null>("Dusk");
  return (
    <div style={{ width: "320px" }}>
      <PreviewTileGroup columns={3} aria-label="Pictures" value={value()} onChange={setValue}>
        {NAMES.map((name) => (
          <PreviewTile value={name} label={name} shape="picture">
            <div />
          </PreviewTile>
        ))}
      </PreviewTileGroup>
      <output data-testid="picked">{value()}</output>
    </div>
  );
}

const tileOf = (name: string) => {
  const tile = screen
    .getByRole("radio", { name })
    .closest<HTMLElement>('[data-slot="preview-tile"]');
  if (!tile) throw new Error(`no tile for ${name}`);
  return tile;
};

const part = (name: string, slot: string) => {
  const found = tileOf(name).querySelector<HTMLElement>(`[data-slot="${slot}"]`);
  if (!found) throw new Error(`no ${slot} in ${name}`);
  return found;
};

describe("PreviewTile picture", () => {
  it("draws a landscape picture over its name, in a press target of at least 44 px", () => {
    render(() => <Pictures />);
    const face = part("Sea", "preview-tile-face").getBoundingClientRect();
    expect(face.width / face.height).toBeCloseTo(1.6, 1);
    expect(part("Sea", "preview-tile-caption").getBoundingClientRect().top).toBeGreaterThanOrEqual(
      face.bottom,
    );
    const target = part("Sea", "radio-group-item-label").getBoundingClientRect();
    expect(target.height).toBeGreaterThanOrEqual(44);
    expect(target.width).toBeGreaterThanOrEqual(44);
  });

  it("marks the picked one with a check, which follows the pick", async () => {
    render(() => <Pictures />);
    const checked = (name: string) =>
      getComputedStyle(part(name, "preview-tile-check")).visibility === "visible";
    expect(NAMES.filter(checked)).toEqual(["Dusk"]);
    await press(part("Moss", "preview-tile-caption"));
    expect(screen.getByTestId("picked").textContent).toBe("Moss");
    expect(NAMES.filter(checked)).toEqual(["Moss"]);
  });

  it("hides the check with whatever hides the pictures", () => {
    const { container } = render(() => (
      <div style={{ visibility: "hidden" }}>
        <Pictures />
      </div>
    ));
    const checks = container.querySelectorAll('[data-slot="preview-tile-check"]');
    expect([...checks].map((el) => getComputedStyle(el).visibility)).toEqual(
      NAMES.map(() => "hidden"),
    );
  });

  it("draws a long name whole, on a second line", () => {
    render(() => (
      <div style={{ width: "290px" }}>
        <PreviewTileGroup columns={3} aria-label="Pictures" value={null} onChange={() => {}}>
          <PreviewTile value="a" label="Lavender Dreams" shape="picture">
            <div />
          </PreviewTile>
        </PreviewTileGroup>
      </div>
    ));
    const words = part("Lavender Dreams", "preview-tile-caption").querySelector("span");
    if (!words) throw new Error("no words");
    const range = document.createRange();
    range.selectNodeContents(words);
    expect(range.getBoundingClientRect().width).toBeLessThanOrEqual(
      words.getBoundingClientRect().width + 0.5,
    );
    expect(words.scrollHeight).toBeLessThanOrEqual(words.clientHeight + 1);
  });
});
