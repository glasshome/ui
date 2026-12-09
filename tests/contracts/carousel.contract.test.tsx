import { render, screen } from "@solidjs/testing-library";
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

async function drag(by: number) {
  const box = (
    document.querySelector('[data-slot="carousel-content"]') as HTMLElement
  ).getBoundingClientRect();
  const y = box.top + box.height / 2;
  const x = box.left + box.width / 2;
  await commands.mouse("move", x, y);
  await commands.mouse("down", x, y);
  for (let i = 1; i <= 4; i++) await commands.mouse("move", x + (by * i) / 4, y);
  await commands.mouse("up", x + by, y);
}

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

  it("C5 autoplay advances every interval, wraps, and holds under a pointer", async () => {
    useFakeTime({ toFake: ["setTimeout", "clearTimeout"] });
    render(() => <Rooms autoplay={STEP_MS} />);
    await vi.advanceTimersByTimeAsync(STEP_MS);
    expect(current()).toBe(1);
    await vi.advanceTimersByTimeAsync(STEP_MS * 2);
    expect(current()).toBe(0);
    const box = (
      document.querySelector('[data-slot="carousel"]') as HTMLElement
    ).getBoundingClientRect();
    await commands.mouse("move", box.left + 4, box.top + 4);
    await vi.advanceTimersByTimeAsync(STEP_MS * 2);
    expect(current()).toBe(0);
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
});
