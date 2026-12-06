import { render, screen } from "@solidjs/testing-library";
import { createSignal, flush, For } from "solid-js";
import { describe, expect, it } from "vitest";

import { carouselItem, carouselTrack } from "../../src/lib/carousel-classes.js";
import { press } from "../press.js";
import { Carousel, CarouselContent, CarouselDots, CarouselItem } from "../../src/solid/carousel.js";

describe("carousel class recipes", () => {
  it("fade rides embla's flex track, not the grid stack", () => {
    expect(carouselTrack("fade")).toContain("flex");
    expect(carouselTrack("fade")).not.toContain("carousel-stack");
    // Stacked-looking slides carry no gutter.
    expect(carouselTrack("fade")).not.toContain("-ml-4");
    expect(carouselTrack("fade", "vertical")).toContain("flex-col");
  });

  it("fade slides fill the viewport, which is what embla snaps to", () => {
    expect(carouselItem("fade")).toContain("basis-full");
    expect(carouselItem("fade")).toContain("shrink-0");
    expect(carouselItem("fade")).toContain("grow-0");
    expect(carouselItem("fade")).not.toContain("pl-4");
  });

  it("slide keeps its gutter and wipe keeps its stack", () => {
    expect(carouselTrack("slide")).toContain("-ml-4");
    expect(carouselItem("slide")).toContain("pl-4");
    expect(carouselTrack("wipe")).toBe("carousel-stack");
    expect(carouselItem("wipe")).toContain("carousel-wipe");
  });
});

describe("fade renders the flex track", () => {
  it("puts the track and slide classes on the rendered parts", () => {
    const { container } = render(() => (
      <Carousel transition="fade">
        <CarouselContent>
          <CarouselItem>one</CarouselItem>
          <CarouselItem>two</CarouselItem>
        </CarouselContent>
      </Carousel>
    ));
    const track = container.querySelector('[data-transition="fade"]');
    expect(track?.classList.contains("flex")).toBe(true);
    expect(track?.classList.contains("carousel-stack")).toBe(false);
    const slide = container.querySelector('[data-slot="carousel-item"]');
    expect(slide?.classList.contains("basis-full")).toBe(true);
  });
});

describe("the engine follows its props", () => {
  it("re-inits when its slide count changes and reports the selected slide", async () => {
    const [slides, setSlides] = createSignal(["a"]);
    const seen: number[] = [];
    render(() => (
      <Carousel loop onChange={(i) => seen.push(i)}>
        <CarouselContent>
          <For each={slides()}>{(s) => <CarouselItem>{s}</CarouselItem>}</For>
        </CarouselContent>
        <CarouselDots />
      </Carousel>
    ));
    setSlides(["a", "b", "c"]);
    flush();
    await expect.poll(() => screen.getAllByRole("button", { name: /slide/i })).toHaveLength(3);
    await press(screen.getAllByRole("button", { name: /slide/i })[2] as HTMLElement);
    await expect.poll(() => seen).toEqual([2]);
  });

  it("scrolls to value and keeps the selected dot in step", async () => {
    const [value, setValue] = createSignal(0);
    render(() => (
      <Carousel value={value()}>
        <CarouselContent>
          <CarouselItem>a</CarouselItem>
          <CarouselItem>b</CarouselItem>
        </CarouselContent>
        <CarouselDots />
      </Carousel>
    ));
    setValue(1);
    flush();
    await expect
      .poll(() =>
        screen.getAllByRole("button", { name: /slide/i })[1]?.getAttribute("aria-current"),
      )
      .toBe("true");
  });
});
