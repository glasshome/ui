/* DeviceTile: a device drawn as its shape; a waiting one offers let in and refuse. */
import { cleanup, render, screen } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { press } from "../press.js";
import { DeviceTile } from "../../src/solid/device-tile.js";

afterEach(cleanup);

describe("DeviceTile", () => {
  it("shows the name, the caption and a shape", () => {
    const { container } = render(() => (
      <DeviceTile name="Kitchen" shape="tablet" caption={<span>This device</span>} />
    ));
    expect(screen.getByText("Kitchen")).toBeTruthy();
    expect(screen.getByText("This device")).toBeTruthy();
    expect(
      container.querySelector('[data-slot="device-tile-shape"]')?.getAttribute("data-shape"),
    ).toBe("tablet");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("a name too long for one line takes a second and stays whole", () => {
    render(() => <DeviceTile name="Wohnzimmer Tablet" shape="tablet" />);
    const name = screen.getByText("Wohnzimmer Tablet");
    expect(name.scrollWidth).toBeLessThanOrEqual(name.clientWidth);
    expect(name.scrollHeight).toBeLessThanOrEqual(name.clientHeight);
  });

  it("current is marked", () => {
    const { container } = render(() => <DeviceTile name="Hall" shape="phone" current />);
    expect(container.querySelector('[data-slot="device-tile"]')?.hasAttribute("data-current")).toBe(
      true,
    );
  });

  it("waiting device offers allow and refuse by name", async () => {
    let allowed = 0;
    let refused = 0;
    render(() => (
      <DeviceTile
        name="Guest phone"
        shape="phone"
        waiting={{
          onAllow: () => (allowed += 1),
          onRefuse: () => (refused += 1),
          allowLabel: "Let in",
          refuseLabel: "Refuse",
        }}
      />
    ));
    await press(screen.getByRole("button", { name: "Let in" }));
    await press(screen.getByRole("button", { name: "Refuse" }));
    expect([allowed, refused]).toEqual([1, 1]);
  });

  it("a device with no waiting offer has no buttons", () => {
    render(() => <DeviceTile name="Desk" shape="desk" />);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  // test-change-ok the press is a button over the whole tile, so the caption sits beside it in the tile
  it("a pressable device is one button over the tile, named by its press label", async () => {
    let pressed = 0;
    render(() => (
      <DeviceTile
        name="Desk"
        shape="desk"
        caption={<span>Last week</span>}
        pressLabel="Sign out Desk"
        onPress={() => (pressed += 1)}
      />
    ));
    const tile = screen.getByRole("button", { name: "Sign out Desk" });
    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(tile.closest("[data-slot=device-tile]")?.textContent).toContain("Last week");
    await press(tile);
    expect(pressed).toBe(1);
  });

  it("a quote or backslash in the picture path stays inside the url", () => {
    const { container } = render(() => (
      <DeviceTile name="Hall" shape="tablet" picture={'/p/a"b\\c.png'} />
    ));
    const shape = container.querySelector('[data-slot="device-tile-shape"]') as HTMLElement;
    expect(shape.style.backgroundImage).toBe('url("/p/a\\"b\\\\c.png")');
  });

  it("a tile takes a press or a waiting offer, never both", () => {
    const offer = {
      onAllow: () => {},
      onRefuse: () => {},
      allowLabel: "Let in",
      refuseLabel: "Refuse",
    };
    const both = () => (
      // @ts-expect-error onPress and waiting never meet: a press inside the offer would nest buttons
      <DeviceTile name="Desk" shape="desk" onPress={() => {}} pressLabel="Desk" waiting={offer} />
    );
    expect(both).toBeTypeOf("function");
  });
});
