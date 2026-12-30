/* GlyphTileGroup: a glyph over a name, picked or cleared by tapping, a row on a phone and a wrap from `sm`. */
import { cleanup, render, screen } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { afterEach, describe, expect, it, onTestFinished, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { press } from "../press.js";
import { setViewportWidth } from "../viewport.js";
import { GlyphTile, GlyphTileGroup } from "../../src/solid/glyph-tile.js";

afterEach(cleanup);

const ROOMS = ["Garage", "Kitchen", "Bedroom", "Hallway", "Office", "Garden", "Attic", "Cellar"];

function Rooms(props: { initial?: string | null }) {
  const [value, setValue] = createSignal<string | null>(props.initial ?? null);
  return (
    <div style={{ width: "100%" }}>
      <GlyphTileGroup aria-label="Rooms" value={value()} onChange={setValue}>
        {ROOMS.map((name) => (
          <GlyphTile value={name} icon="mdi:home" label={name} badge="lucide:link" />
        ))}
      </GlyphTileGroup>
      <output data-testid="picked">{value() ?? "none"}</output>
    </div>
  );
}

const tile = (name: string) => screen.getByRole("button", { name });

describe("GlyphTileGroup", () => {
  it("picks a tile and clears it when tapped again", async () => {
    render(() => <Rooms />);
    await press(tile("Kitchen"));
    expect(screen.getByTestId("picked").textContent).toBe("Kitchen");
    expect(tile("Kitchen").getAttribute("aria-pressed")).toBe("true");
    await press(tile("Kitchen"));
    expect(screen.getByTestId("picked").textContent).toBe("none");
    expect(tile("Kitchen").getAttribute("aria-pressed")).toBe("false");
  });

  it("moves the pick to another tile in one tap", async () => {
    render(() => <Rooms initial="Garage" />);
    await press(tile("Office"));
    expect(screen.getByTestId("picked").textContent).toBe("Office");
    expect(tile("Garage").getAttribute("aria-pressed")).toBe("false");
  });

  it("picks from the keyboard", async () => {
    render(() => <Rooms />);
    tile("Hallway").focus();
    await userEvent.keyboard(" ");
    expect(screen.getByTestId("picked").textContent).toBe("Hallway");
  });

  it("marks only the picked tile with its badge", () => {
    render(() => <Rooms initial="Attic" />);
    const shown = (name: string) => {
      const badge = tile(name).querySelector('[data-slot="glyph-tile-badge"]');
      return getComputedStyle(badge as Element).display !== "none";
    };
    expect(shown("Attic")).toBe(true);
    expect(shown("Cellar")).toBe(false);
  });

  it("is one row that scrolls sideways on a phone", async () => {
    await setViewportWidth(390);
    onTestFinished(() => setViewportWidth(1024));
    render(() => <Rooms />);
    const group = screen.getByRole("group", { name: "Rooms" });
    expect(getComputedStyle(group).overflowX).toBe("auto");
    expect(getComputedStyle(group).flexWrap).toBe("nowrap");
    expect(group.scrollWidth).toBeGreaterThan(group.clientWidth);
  });

  it("wraps onto further rows from sm up", async () => {
    await setViewportWidth(700);
    onTestFinished(() => setViewportWidth(1024));
    render(() => (
      <div style={{ width: "300px" }}>
        <Rooms />
      </div>
    ));
    const group = screen.getByRole("group", { name: "Rooms" });
    expect(getComputedStyle(group).flexWrap).toBe("wrap");
    const tops = new Set(ROOMS.map((name) => Math.round(tile(name).getBoundingClientRect().top)));
    expect(tops.size).toBeGreaterThan(1);
    expect(group.scrollWidth).toBeLessThanOrEqual(group.clientWidth);
  });

  it("keeps the pick on a second tap when required", async () => {
    const onChange = vi.fn();
    render(() => (
      <GlyphTileGroup required aria-label="Mode" value="night" onChange={onChange}>
        <GlyphTile value="day" icon="mdi:weather-sunny" label="Day" />
        <GlyphTile value="night" icon="mdi:weather-night" label="Night" />
        <GlyphTile value="auto" icon="mdi:brightness-auto" label="Auto" />
      </GlyphTileGroup>
    ));
    await press(tile("Night"));
    expect(onChange).not.toHaveBeenCalled();
    expect(tile("Night").getAttribute("aria-pressed")).toBe("true");
  });

  it("gives every tile the same width and no scroll when fill is set", () => {
    render(() => (
      <div style={{ width: "400px" }}>
        <GlyphTileGroup fill aria-label="Style" value={null} onChange={() => {}}>
          {["One", "Two", "Three", "Four", "Five"].map((name) => (
            <GlyphTile value={name} icon="mdi:home" label={name} />
          ))}
        </GlyphTileGroup>
      </div>
    ));
    const group = screen.getByRole("group", { name: "Style" });
    const widths = ["One", "Two", "Three", "Four", "Five"].map(
      (name) => tile(name).getBoundingClientRect().width,
    );
    expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(1);
    expect(group.scrollWidth).toBe(group.clientWidth);
    const rects = ["One", "Two", "Three", "Four", "Five"].map((name) =>
      tile(name).getBoundingClientRect(),
    );
    expect(new Set(rects.map((r) => Math.round(r.top))).size).toBe(1);
    const style = getComputedStyle(group);
    const inset = Number.parseFloat(style.paddingRight) + Number.parseFloat(style.borderRightWidth);
    expect(rects.at(-1)?.right).toBeCloseTo(group.getBoundingClientRect().right - inset, 0);
    expect(rects[0]?.height).toBeCloseTo(11 * 0.27 * 16, 0);
  });

  it("shows the reason under the group, keeps tiles focusable and still reports a pick", async () => {
    const onChange = vi.fn();
    render(() => (
      <GlyphTileGroup
        aria-label="Edge"
        value="day"
        onChange={onChange}
        reason={<span>Widgets show up without moving.</span>}
      >
        <GlyphTile value="day" icon="mdi:weather-sunny" label="Day" />
        <GlyphTile value="night" icon="mdi:weather-night" label="Night" />
      </GlyphTileGroup>
    ));
    const group = screen.getByRole("group", { name: "Edge" });
    const line = screen.getByText("Widgets show up without moving.").parentElement as HTMLElement;
    expect(group.getAttribute("aria-describedby")).toBe(line.id);
    expect(group.compareDocumentPosition(line) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(Number(getComputedStyle(group).opacity)).toBeLessThan(1);
    tile("Night").focus();
    expect(document.activeElement).toBe(tile("Night"));
    await press(tile("Night"));
    expect(onChange).toHaveBeenCalledWith("night");
  });

  it("names a tile by name while its word stays short", () => {
    render(() => (
      <GlyphTileGroup aria-label="Appear" value="up" onChange={() => {}}>
        <GlyphTile value="up" icon="mdi:arrow-up" label="Up" name="Slide up" />
        <GlyphTile value="none" icon="mdi:cancel" label="None" />
      </GlyphTileGroup>
    ));
    const named = screen.getByRole("button", { name: "Slide up" });
    expect(named.textContent).toBe("Up");
    expect(screen.getByRole("button", { name: "None" })).toBeTruthy();
  });

  it("dims and points at a line elsewhere without drawing one", () => {
    render(() => (
      <div>
        <GlyphTileGroup dimmed describedBy="why" aria-label="Leave" value="a" onChange={() => {}}>
          <GlyphTile value="a" icon="mdi:home" label="A" />
        </GlyphTileGroup>
        <p id="why">Widgets show up without moving.</p>
      </div>
    ));
    const group = screen.getByRole("group", { name: "Leave" });
    expect(group.getAttribute("aria-describedby")).toBe("why");
    expect(Number(getComputedStyle(group).opacity)).toBeLessThan(1);
    expect(group.parentElement?.querySelector('[data-slot="glyph-tile-reason"]')).toBeNull();
  });
});
