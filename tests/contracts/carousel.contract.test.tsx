import { render, screen } from "@solidjs/testing-library";
import { createSignal, flush } from "solid-js";
import { describe, expect, it, onTestFinished, vi } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { Carousel, CarouselContent, CarouselDots, CarouselItem } from "../../src/solid/carousel.js";
import { useFakeTime } from "../../src/testing/index.js";
import { press } from "../press.js";

const STEP_MS = 1000;

const dots = () => screen.getAllByRole("tab", { name: /slide/i });
const current = () => dots().findIndex((dot) => dot.getAttribute("aria-selected") === "true");
const shown = () =>
  [...document.querySelectorAll('[data-slot="carousel-item"]')]
    .filter((slide) => getComputedStyle(slide).visibility === "visible")
    .map((slide) => slide.textContent);

const Rooms = (props: { loop?: boolean; autoplay?: number; onChange?: (i: number) => void }) => (
  <Carousel loop={props.loop} autoplay={props.autoplay} onChange={props.onChange}>
    <CarouselContent>
      <CarouselItem class="h-40">a</CarouselItem>
      <CarouselItem class="h-40">b</CarouselItem>
      <CarouselItem class="h-40">c</CarouselItem>
    </CarouselContent>
    <CarouselDots />
  </Carousel>
);

const viewportBox = () =>
  (document.querySelector('[data-slot="carousel-content"]') as HTMLElement).getBoundingClientRect();

async function drag(by: number, out = 0) {
  const box = viewportBox();
  const y = box.top + box.height / 2;
  const x = box.left + box.width / 2;
  await commands.mouse("move", x, y);
  await commands.mouse("down", x, y);
  for (let i = 1; i <= 4; i++) await commands.mouse("move", x + (by * i) / 4, y);
  if (out) await commands.mouse("move", x + by, y + out);
  await commands.mouse("up", x + by, y + out);
}

const shownSlide = () =>
  document.querySelector<HTMLElement>('[data-slot="carousel-item"][data-selected]');
const settled = () => shownSlide()?.getAnimations().length ?? -1;

describe("Carousel contract", () => {
  it("C1 a tab per slide, the first selected and in reach, and only its slide visible", () => {
    render(() => <Rooms />);
    expect(screen.getAllByRole("tablist")).toHaveLength(1);
    expect(dots().map((dot) => dot.getAttribute("aria-selected"))).toEqual([
      "true",
      "false",
      "false",
    ]);
    expect(dots().map((dot) => dot.tabIndex)).toEqual([0, -1, -1]);
    expect(shown()).toEqual(["a"]);
  });

  it("C2 a pressed dot shows its slide and reports it", async () => {
    const seen: number[] = [];
    render(() => <Rooms onChange={(i) => seen.push(i)} />);
    await press(dots()[1] as HTMLElement);
    await expect.poll(shown).toEqual(["b"]);
    expect(current()).toBe(1);
    expect(seen).toEqual([1]);
  });

  it("C3 arrows step, the ends hold without loop, and a loop steps forward from the last", async () => {
    const { unmount } = render(() => <Rooms />);
    dots()[0]?.focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(current()).toBe(0);
    await userEvent.keyboard("{ArrowRight}");
    await expect.poll(current).toBe(1);
    unmount();
    render(() => <Rooms loop />);
    await press(dots()[2] as HTMLElement);
    dots()[2]?.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect.poll(current).toBe(0);
    const track = document.querySelector('[data-slot="carousel-track"]');
    expect(track?.getAttribute("data-dir")).toBe("next");
  });

  it("C3 a value moved from the last slide to the first in a loop goes forward", async () => {
    const [value, setValue] = createSignal(2);
    render(() => (
      <Carousel loop value={value()}>
        <CarouselContent>
          <CarouselItem class="h-40">a</CarouselItem>
          <CarouselItem class="h-40">b</CarouselItem>
          <CarouselItem class="h-40">c</CarouselItem>
        </CarouselContent>
        <CarouselDots />
      </Carousel>
    ));
    setValue(0);
    flush();
    await expect.poll(current).toBe(0);
    const track = document.querySelector('[data-slot="carousel-track"]');
    expect(track?.getAttribute("data-dir")).toBe("next");
  });

  it("C4 a drag past its threshold shows the neighbour and swallows its click; a short one does nothing", async () => {
    const clicks: Element[] = [];
    const heard = (e: MouseEvent) => clicks.push(e.target as Element);
    document.addEventListener("click", heard);
    onTestFinished(() => document.removeEventListener("click", heard));
    render(() => <Rooms />);
    await drag(-20);
    expect(current()).toBe(0);
    clicks.length = 0;
    await drag(-120);
    await expect.poll(current).toBe(1);
    expect(clicks.filter((target) => target.closest('[data-slot="carousel-item"]'))).toEqual([]);
    await drag(120);
    await expect.poll(current).toBe(0);
  });

  it("C5 autoplay advances every interval, wraps, keeps going with a dot focused, and holds under a pointer", async () => {
    useFakeTime({ toFake: ["setTimeout", "clearTimeout"] });
    render(() => <Rooms autoplay={STEP_MS} />);
    await vi.advanceTimersByTimeAsync(STEP_MS);
    expect(current()).toBe(1);
    await vi.advanceTimersByTimeAsync(STEP_MS * 2);
    expect(current()).toBe(0);
    dots()[0]?.focus();
    await vi.advanceTimersByTimeAsync(STEP_MS);
    expect(current()).toBe(1);
    const box = (
      document.querySelector('[data-slot="carousel"]') as HTMLElement
    ).getBoundingClientRect();
    await commands.mouse("move", box.left + 4, box.top + 4);
    await vi.advanceTimersByTimeAsync(STEP_MS * 2);
    expect(current()).toBe(1);
  });

  it("C6 dots laid over the slides take a press at their centre", async () => {
    render(() => (
      <Carousel style={{ position: "relative" }}>
        <CarouselContent>
          <CarouselItem class="h-40">a</CarouselItem>
          <CarouselItem class="h-40">b</CarouselItem>
        </CarouselContent>
        <CarouselDots style={{ position: "absolute", left: "0", right: "0", bottom: "0" }} />
      </Carousel>
    ));
    const box = (dots()[1] as HTMLElement).getBoundingClientRect();
    await commands.mouse("press", box.left + box.width / 2, box.top + box.height / 2);
    await expect.poll(current).toBe(1);
  });

  it("C7 a mouse drag released outside the carousel ends there, and the next click is a click", async () => {
    const clicks: Element[] = [];
    const heard = (e: MouseEvent) => clicks.push(e.target as Element);
    document.addEventListener("click", heard);
    onTestFinished(() => document.removeEventListener("click", heard));
    render(() => <Rooms />);
    await drag(-60, viewportBox().height);
    await expect.poll(current).toBe(1);
    const track = document.querySelector('[data-slot="carousel-track"]');
    expect(track?.hasAttribute("data-dragging")).toBe(false);
    clicks.length = 0;
    const box = viewportBox();
    await commands.mouse("press", box.left + box.width / 2, box.top + box.height / 2);
    expect(current()).toBe(1);
    expect(clicks.map((target) => target.textContent)).toEqual(["b"]);
  });

  it("C8 a drag that changes nothing leaves the shown slide still, after a move and at an end", async () => {
    render(() => <Rooms />);
    await press(dots()[2] as HTMLElement);
    await expect.poll(current).toBe(2);
    await expect.poll(settled).toBe(0);
    await drag(-20);
    expect(settled()).toBe(0);
    await drag(-120);
    expect(current()).toBe(2);
    expect(settled()).toBe(0);
  });

  it("C9 a mouse drag on a picture swipes and starts no native drag", async () => {
    const PIXEL =
      "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='10'/>";
    render(() => (
      <Carousel>
        <CarouselContent>
          <CarouselItem>
            <img src={PIXEL} alt="one" style={{ width: "100%", height: "160px" }} />
          </CarouselItem>
          <CarouselItem>
            <img src={PIXEL} alt="two" style={{ width: "100%", height: "160px" }} />
          </CarouselItem>
        </CarouselContent>
        <CarouselDots />
      </Carousel>
    ));
    await drag(-120);
    await expect.poll(current).toBe(1);
  });
});
