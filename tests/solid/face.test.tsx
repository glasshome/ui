/* Face: a person as a round initial with an optional mark and caption. */
import { cleanup, render, screen } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { press } from "../press.js";
import { Face } from "../../src/solid/face.js";

afterEach(cleanup);

describe("Face", () => {
  it("face shows the initial and its caption", () => {
    render(() => <Face name="Maya" caption={<span>Owner</span>} />);
    expect(screen.getByText("M")).toBeTruthy();
    expect(screen.getByText("Owner")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("a plain face is one image named by its name", () => {
    render(() => <Face name="Maya" caption={<span>Owner</span>} />);
    expect(screen.getByRole("img", { name: "Maya" })).toBeTruthy();
  });

  it("initial overrides the first letter of the name", () => {
    render(() => <Face name="Maya" initial="Q" />);
    expect(screen.getByText("Q")).toBeTruthy();
  });

  it("dashed face is aria-hidden", () => {
    const { container } = render(() => <Face name="Add" dashed />);
    const root = container.querySelector('[data-slot="face"]');
    expect(root?.getAttribute("aria-hidden")).toBe("true");
  });

  it("a face with onPress is one button named by its name and caption", async () => {
    let taps = 0;
    render(() => (
      <Face name="Maya" mark="crown" caption={<span>Owner</span>} onPress={() => (taps += 1)} />
    ));
    const button = screen.getByRole("button", { name: /^Maya/ });
    expect(screen.getAllByRole("button")).toHaveLength(1);
    await press(button);
    expect(taps).toBe(1);
  });

  it("a mark is drawn and carries no name of its own", () => {
    const { container } = render(() => <Face name="Maya" mark="waiting" />);
    const mark = container.querySelector('[data-slot="face-mark"]');
    expect(mark?.getAttribute("data-mark")).toBe("waiting");
    expect(mark?.getAttribute("aria-hidden")).toBe("true");
  });

  it("size scales the disc", () => {
    const { container } = render(() => <Face name="Maya" size={60} />);
    const disc = container.querySelector('[data-slot="face-disc"]') as HTMLElement;
    expect(disc.getBoundingClientRect().width).toBe(60);
  });
});
