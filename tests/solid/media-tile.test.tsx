import { cleanup, render, screen } from "@solidjs/testing-library";
import { afterEach, describe, expect, it, vi } from "vitest";
import { contrast, painted } from "../harness/contrast.js";
import { press } from "../press.js";

import type { StoredMedia } from "../../src/solid/media-store.js";
import { MediaTile } from "../../src/solid/media-tile.jsx";

const image = (usedBy = 0): StoredMedia => ({
  id: "a",
  mimeType: "image/png",
  width: 100,
  height: 80,
  size: 1234,
  usedBy,
});

const noop = () => {};

afterEach(cleanup);

describe("MediaTile", () => {
  it.each(["light", "dark"])("the red bin reads over any photo, %s", (theme) => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    render(() => (
      <MediaTile
        item={image()}
        thumbUrl="/api/media/a/thumb"
        label="Use a"
        deleteLabel="Delete a"
        broken={false}
        onSelect={noop}
        onBroken={noop}
        onDelete={noop}
      />
    ));
    const bin = getComputedStyle(screen.getByRole("button", { name: "Delete a" }));
    for (const photo of ["white", "gray", "black"]) {
      const plate = painted(photo, bin.backgroundColor);
      expect(contrast(painted(bin.color), plate), photo).toBeGreaterThanOrEqual(3);
    }
  });

  it("badges an unused image, and only when asked", () => {
    render(() => (
      <MediaTile
        item={image()}
        thumbUrl="/api/media/a/thumb"
        label="Use a"
        broken={false}
        markUnused
        onSelect={noop}
        onBroken={noop}
      />
    ));
    const badge = screen.getByTestId("media-tile-unused");
    expect(badge.textContent).toBe("Unused");
  });

  it("marks the tile of an unused image, a used one stays plain", () => {
    const tile = (usedBy: number) =>
      render(() => (
        <MediaTile
          item={image(usedBy)}
          thumbUrl="/api/media/a/thumb"
          label="Use a"
          broken={false}
          markUnused
          onSelect={noop}
          onBroken={noop}
        />
      ));
    tile(0);
    const unused = document.querySelector('[data-slot="media-tile"]');
    expect(unused?.hasAttribute("data-unused")).toBe(true);
    cleanup();
    tile(2);
    expect(document.querySelector('[data-slot="media-tile"]')?.hasAttribute("data-unused")).toBe(
      false,
    );
  });

  it("keeps an unused picture clear under a word in the page's own colours", () => {
    render(() => (
      <MediaTile
        item={image()}
        thumbUrl="/api/media/a/thumb"
        label="Use a"
        broken={false}
        markUnused
        onSelect={noop}
        onBroken={noop}
      />
    ));
    const picture = document.querySelector('[data-slot="media-tile-image"]');
    if (!picture) throw new Error("no picture");
    expect(getComputedStyle(picture).opacity).toBe("1");
    const word = screen.getByTestId("media-tile-unused");
    const probe = document.createElement("span");
    probe.className = "text-foreground";
    word.after(probe);
    expect(getComputedStyle(word).color).toBe(getComputedStyle(probe).color);
  });

  it("leaves a used image unbadged", () => {
    render(() => (
      <MediaTile
        item={image(2)}
        thumbUrl="/api/media/a/thumb"
        label="Use a"
        broken={false}
        markUnused
        onSelect={noop}
        onBroken={noop}
      />
    ));
    expect(screen.queryByTestId("media-tile-unused")).toBeNull();
  });

  it("takes its accessible label from the caller's action", () => {
    render(() => (
      <MediaTile
        item={image()}
        thumbUrl="/api/media/a/thumb"
        label="View a"
        broken={false}
        onSelect={noop}
        onBroken={noop}
      />
    ));
    expect(screen.getByTestId("media-tile").getAttribute("aria-label")).toBe("View a");
  });

  it("reports the click and the image failing to load", async () => {
    const onSelect = vi.fn();
    const onBroken = vi.fn();
    render(() => (
      <MediaTile
        item={image()}
        thumbUrl="/api/media/a/thumb"
        label="Use a"
        broken={false}
        onSelect={onSelect}
        onBroken={onBroken}
      />
    ));
    await expect.poll(() => onBroken).toHaveBeenCalledTimes(1);

    await press(screen.getByTestId("media-tile"));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("swaps a broken image for a glyph, not a blank grey square", () => {
    render(() => (
      <MediaTile
        item={image()}
        thumbUrl="/api/media/a/thumb"
        label="Use a"
        broken
        onSelect={noop}
        onBroken={noop}
      />
    ));
    expect(screen.getByTestId("media-tile").querySelector("img")).toBeNull();
    expect(screen.getByTestId("media-tile-broken")).toBeTruthy();
  });

  it("shows a delete control only when the caller can delete, outside the tile button", async () => {
    const onDelete = vi.fn();
    const { unmount } = render(() => (
      <MediaTile
        item={image()}
        thumbUrl="/api/media/a/thumb"
        label="Use a"
        broken={false}
        onSelect={noop}
        onBroken={noop}
      />
    ));
    expect(document.querySelector('[data-slot="media-tile-delete"]')).toBeNull();
    unmount();

    render(() => (
      <MediaTile
        item={image()}
        thumbUrl="/api/media/a/thumb"
        label="Use a"
        broken={false}
        onSelect={noop}
        onBroken={noop}
        onDelete={onDelete}
      />
    ));
    const del = document.querySelector('[data-slot="media-tile-delete"]') as HTMLButtonElement;
    expect(screen.getByTestId("media-tile").contains(del)).toBe(false);
    await press(del);
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(del.className).toContain("after:-inset-1.5");
    expect(del.className).toContain("size-8");
  });

  it("marks the selected tile for a picker and stays silent otherwise", () => {
    const { unmount } = render(() => (
      <MediaTile
        item={image()}
        thumbUrl="/api/media/a/thumb"
        label="Use a"
        broken={false}
        selected
        onSelect={noop}
        onBroken={noop}
      />
    ));
    expect(screen.getByTestId("media-tile").getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByTestId("media-tile").className).toContain("ring-foreground");
    unmount();

    render(() => (
      <MediaTile
        item={image()}
        thumbUrl="/api/media/a/thumb"
        label="Use a"
        broken={false}
        onSelect={noop}
        onBroken={noop}
      />
    ));
    expect(screen.getByTestId("media-tile").hasAttribute("aria-pressed")).toBe(false);
  });

  it("names the delete control with deleteLabel when given", () => {
    render(() => (
      <MediaTile
        item={{ ...image(), usedBy: 1 }}
        thumbUrl="/t"
        label="Picture 1"
        broken={false}
        deleteLabel="Delete picture 1"
        onSelect={noop}
        onBroken={noop}
        onDelete={noop}
      />
    ));
    expect(screen.getByRole("button", { name: "Delete picture 1" })).toBeTruthy();
  });
});
