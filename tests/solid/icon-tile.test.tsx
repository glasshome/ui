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
});
