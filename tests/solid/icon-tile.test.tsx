/* IconTile: a small picture-and-word choice. */
import { cleanup, render, screen } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { press } from "../press.js";
import { IconTile } from "../../src/solid/icon-tile.js";

afterEach(cleanup);

describe("IconTile", () => {
  it("without onPress it is plain text and no button", () => {
    render(() => <IconTile icon="lucide:eye" label="See" />);
    expect(screen.getByText("See")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("icon tile with play mark is one button named by its label", async () => {
    let taps = 0;
    const { container } = render(() => (
      <IconTile icon="lucide:book" label="Guides" mark="play" onPress={() => (taps += 1)} />
    ));
    expect(screen.getAllByRole("button")).toHaveLength(1);
    const button = screen.getByRole("button", { name: "Guides" });
    expect(container.querySelector('[data-slot="icon-tile-mark"]')?.getAttribute("data-mark")).toBe(
      "play",
    );
    await press(button);
    expect(taps).toBe(1);
  });

  it("on is reported as pressed", () => {
    render(() => <IconTile icon="lucide:eye" label="See" on onPress={() => {}} />);
    expect(screen.getByRole("button", { name: "See" }).getAttribute("aria-pressed")).toBe("true");
  });

  it("a plate sits on the word's line and joins the tile's name", () => {
    render(() => (
      <IconTile
        icon="lucide:palette"
        label="Make"
        plate={<span data-testid="plate">Pro</span>}
        onPress={() => {}}
      />
    ));
    const plate = screen.getByTestId("plate").getBoundingClientRect();
    const word = screen.getByText("Make").getBoundingClientRect();
    expect(plate.left).toBeGreaterThanOrEqual(word.right);
    expect(Math.abs(plate.top + plate.height / 2 - (word.top + word.height / 2))).toBeLessThan(4);
    expect(screen.getByRole("button", { name: "Make Pro" })).toBeTruthy();
  });

  it("an undefined plate leaves the name the label alone", () => {
    render(() => (
      <IconTile icon="lucide:palette" label="Make" plate={undefined} onPress={() => {}} />
    ));
    expect(screen.getByRole("button", { name: "Make" })).toBeTruthy();
  });
});
