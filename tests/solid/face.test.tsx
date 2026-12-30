/* Face: a person as a round initial with an optional mark and caption. */
import { cleanup, render, screen } from "@solidjs/testing-library";
import { createSignal, flush } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";
import { press } from "../press.js";
import { Avatar, AvatarFallback } from "../../src/solid/avatar.js";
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

  it("a pressable face is named by its name alone and described by its caption", () => {
    render(() => <Face name="Maya" caption={<span>See the home look</span>} onPress={() => {}} />);
    const button = screen.getByRole("button", { name: "Maya" });
    expect(button.getAttribute("aria-describedby")).toBe(
      screen.getByText("See the home look").parentElement?.id,
    );
  });

  it("a decorative face carries no image role", () => {
    const { container } = render(() => <Face name="Maya" decorative />);
    expect(container.querySelector("[role]")).toBeNull();
  });

  it("a face with onPress is one button named by its name", async () => {
    let taps = 0;
    render(() => (
      <Face name="Maya" mark="crown" caption={<span>Owner</span>} onPress={() => (taps += 1)} />
    ));
    const button = screen.getByRole("button", { name: "Maya" });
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

  it("each mark has a shape of its own", () => {
    const marks = ["crown", "waiting", "own-look"] as const;
    const { container } = render(() => (
      <>
        {marks.map((mark) => (
          <Face name="Maya" mark={mark} />
        ))}
      </>
    ));
    const drawn = [...container.querySelectorAll('[data-slot="face-mark"]')];
    expect(drawn.map((mark) => mark.getAttribute("data-mark"))).toEqual([...marks]);
    expect(new Set(drawn.map((mark) => mark.innerHTML)).size).toBe(3);
  });

  it("size scales the disc", () => {
    const { container } = render(() => <Face name="Maya" size={60} />);
    const disc = container.querySelector('[data-slot="avatar"]') as HTMLElement;
    expect(disc.getBoundingClientRect().width).toBe(60);
  });

  it("a face with no color is drawn exactly as the avatar fallback it replaced", () => {
    render(() => (
      <>
        <Face name="Maya" discClass="size-11" initialSize={12} />
        <Avatar class="size-11" data-testid="avatar">
          <AvatarFallback style={{ "font-size": "12px" }}>M</AvatarFallback>
        </Avatar>
      </>
    ));
    const face = document.querySelector('[data-slot="avatar-fallback"]');
    const avatar = screen.getByTestId("avatar").querySelector('[data-slot="avatar-fallback"]');
    const read = (el: Element | null) => {
      const style = getComputedStyle(el as Element);
      const box = (el as Element).getBoundingClientRect();
      return [
        style.backgroundColor,
        style.backgroundImage,
        style.boxShadow,
        style.backdropFilter,
        style.borderRadius,
        style.fontSize,
        style.fontWeight,
        style.color,
        box.width,
        box.height,
      ];
    };
    expect(read(face)).toEqual(read(avatar));
  });

  it("a framed face shows a caption that changes and one that arrives after mount", async () => {
    const [caption, setCaption] = createSignal<string | undefined>(undefined);
    render(() => <Face name="Maya" onPress={() => {}} caption={caption()} />);
    expect(screen.queryByText("Owner")).toBeNull();
    setCaption("Owner");
    expect(await screen.findByText("Owner")).toBeTruthy();
    setCaption("Guest");
    expect(await screen.findByText("Guest")).toBeTruthy();
    expect(screen.queryByText("Owner")).toBeNull();
  });

  it("a plain face updates its class and size when the props change", () => {
    const [cls, setCls] = createSignal("one");
    const [size, setSize] = createSignal(40);
    const { container } = render(() => <Face name="Maya" class={cls()} size={size()} />);
    const disc = container.querySelector('[data-slot="avatar"]') as HTMLElement;
    expect(disc.classList.contains("one")).toBe(true);
    setCls("two");
    setSize(60);
    flush();
    expect(disc.classList.contains("two")).toBe(true);
    expect(disc.classList.contains("one")).toBe(false);
    expect(disc.getBoundingClientRect().width).toBe(60);
  });
});
