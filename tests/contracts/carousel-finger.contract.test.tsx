import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { commands } from "vitest/browser";
import { Carousel, CarouselContent, CarouselDots, CarouselItem } from "../../src/solid/carousel.js";

const dots = () => screen.getAllByRole("tab", { name: /slide/i });
const current = () => dots().findIndex((dot) => dot.getAttribute("aria-selected") === "true");
const dragging = () =>
  document.querySelector('[data-slot="carousel-track"]')?.hasAttribute("data-dragging");

const Rooms = () => (
  <Carousel>
    <CarouselContent>
      <CarouselItem class="h-40">a</CarouselItem>
      <CarouselItem class="h-40">b</CarouselItem>
      <CarouselItem class="h-40">c</CarouselItem>
    </CarouselContent>
    <CarouselDots />
  </Carousel>
);

async function swipe(byX: number, byY = 0) {
  const box = (
    document.querySelector('[data-slot="carousel-content"]') as HTMLElement
  ).getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  await commands.touch("down", x, y);
  for (let i = 1; i <= 6; i++) await commands.touch("move", x + (byX * i) / 6, y + (byY * i) / 6);
  await commands.touch("up", x + byX, y + byY);
}

describe("Carousel contract, touch", () => {
  it("C4 a finger swiped left past the threshold shows the next slide, and swiped right the previous", async () => {
    render(() => <Rooms />);
    await swipe(-120);
    await expect.poll(current).toBe(1);
    expect(dragging()).toBe(false);
    await swipe(120);
    await expect.poll(current).toBe(0);
    expect(dragging()).toBe(false);
  });

  it("C4 a finger drawn across the carousel's axis leaves the slide and ends the drag", async () => {
    render(() => <Rooms />);
    await swipe(10, 120);
    expect(current()).toBe(0);
    expect(dragging()).toBe(false);
    await swipe(-120);
    await expect.poll(current).toBe(1);
  });
});
