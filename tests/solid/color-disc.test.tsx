import { cleanup, render, screen } from "@solidjs/testing-library";
import { afterEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { ColorDisc, TemperatureBar } from "../../src/solid/color-disc.js";

afterEach(cleanup);

describe("ColorDisc", () => {
  it("takes and emits { h, s } and paints the thumb in the same colour", async () => {
    const seen: { h: number; s: number }[] = [];
    render(() => <ColorDisc value={{ h: 100, s: 50 }} onChange={(c) => seen.push(c)} />);
    const thumb = screen.getByRole("slider", { name: "Colour" });
    expect(getComputedStyle(thumb).backgroundColor).toBe("rgb(170, 255, 128)");

    thumb.focus();
    await userEvent.keyboard("{Shift>}{ArrowRight}{ArrowUp}{/Shift}");

    expect(seen).toEqual([
      { h: 110, s: 50 },
      { h: 100, s: 60 },
    ]);
  });
});

describe("ColorDisc keys", () => {
  it("emit whole numbers, as a drag does", async () => {
    const seen: { h: number; s: number }[] = [];
    render(() => <ColorDisc value={{ h: 100.4, s: 50.6 }} onChange={(c) => seen.push(c)} />);
    screen.getByRole("slider", { name: "Colour" }).focus();
    await userEvent.keyboard("{ArrowRight}{ArrowUp}");
    expect(seen).toEqual([
      { h: 102, s: 51 },
      { h: 100, s: 53 },
    ]);
  });
});

describe("TemperatureBar", () => {
  it("steps its Kelvin from the keyboard", async () => {
    const onChange = vi.fn();
    render(() => <TemperatureBar value={2700} onChange={onChange} />);

    screen.getByRole("slider", { name: "White" }).focus();
    await userEvent.keyboard("{ArrowRight}");

    expect(onChange).toHaveBeenCalledWith(2800);
  });
});
