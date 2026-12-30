import { render, screen } from "@solidjs/testing-library";
import { createSignal, flush, For } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";

import { carouselItem, carouselTrack } from "../../src/lib/carousel-classes.js";
import { press } from "../press.js";
import { Carousel, CarouselContent, CarouselDots, CarouselItem } from "../../src/solid/carousel.js";
import { useFakeTime } from "../../src/testing/index.js";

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

describe("fade renders the stacked track", () => {
  it("marks the track with its transition and the first slide as shown", () => {
    const { container } = render(() => (
      <Carousel transition="fade">
        <CarouselContent>
          <CarouselItem>one</CarouselItem>
          <CarouselItem>two</CarouselItem>
        </CarouselContent>
      </Carousel>
    ));
    const track = container.querySelector('[data-slot="carousel-track"]');
    expect(track?.getAttribute("data-transition")).toBe("fade");
    const slides = container.querySelectorAll('[data-slot="carousel-item"]');
    expect([...slides].map((slide) => slide.hasAttribute("data-selected"))).toEqual([true, false]);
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
    await expect.poll(() => screen.getAllByRole("tab", { name: /slide/i })).toHaveLength(3);
    await press(screen.getAllByRole("tab", { name: /slide/i })[2] as HTMLElement);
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
      .poll(() => screen.getAllByRole("tab", { name: /slide/i })[1]?.getAttribute("aria-selected"))
      .toBe("true");
  });
});

const dots = () => screen.getAllByRole("tab", { name: /slide/i });
const current = () => dots().findIndex((dot) => dot.getAttribute("aria-selected") === "true");

const threeSlides = (props: () => { autoplay?: number; loop?: boolean }) => (
  <Carousel autoplay={props().autoplay} loop={props().loop}>
    <CarouselContent>
      <CarouselItem>a</CarouselItem>
      <CarouselItem>b</CarouselItem>
      <CarouselItem>c</CarouselItem>
    </CarouselContent>
    <CarouselDots />
  </Carousel>
);

describe("autoplay is reactive", () => {
  const STEP_MS = 1000;

  it("advances the selected dot every interval", async () => {
    useFakeTime({ toFake: ["setTimeout", "clearTimeout"] });
    render(() => threeSlides(() => ({ autoplay: STEP_MS })));
    expect(current()).toBe(0);
    await vi.advanceTimersByTimeAsync(STEP_MS);
    expect(current()).toBe(1);
    await vi.advanceTimersByTimeAsync(STEP_MS);
    expect(current()).toBe(2);
  });

  it("starts when an interval arrives after the first mount", async () => {
    useFakeTime({ toFake: ["setTimeout", "clearTimeout"] });
    const [delay, setDelay] = createSignal<number | undefined>(undefined);
    render(() => threeSlides(() => ({ autoplay: delay() })));
    await vi.advanceTimersByTimeAsync(STEP_MS * 5);
    expect(current()).toBe(0);
    setDelay(STEP_MS);
    flush();
    await vi.advanceTimersByTimeAsync(STEP_MS);
    expect(current()).toBe(1);
  });

  it("restarts at the new pace when the interval changes", async () => {
    useFakeTime({ toFake: ["setTimeout", "clearTimeout"] });
    const [delay, setDelay] = createSignal(STEP_MS * 3);
    render(() => threeSlides(() => ({ autoplay: delay() })));
    await vi.advanceTimersByTimeAsync(STEP_MS * 2);
    setDelay(STEP_MS * 5);
    flush();
    await vi.advanceTimersByTimeAsync(STEP_MS * 2);
    expect(current()).toBe(0);
    await vi.advanceTimersByTimeAsync(STEP_MS * 3);
    expect(current()).toBe(1);
  });

  it("keeps its place when the parent recomputes the same interval", async () => {
    useFakeTime({ toFake: ["setTimeout", "clearTimeout"] });
    const [view, setView] = createSignal({ autoplay: STEP_MS * 3 });
    render(() => threeSlides(() => ({ autoplay: view().autoplay })));
    await vi.advanceTimersByTimeAsync(STEP_MS * 2);
    setView({ autoplay: STEP_MS * 3 });
    flush();
    await vi.advanceTimersByTimeAsync(STEP_MS);
    expect(current()).toBe(1);
  });
});

describe("loop and keyboard", () => {
  it("wraps ArrowRight from the last slide to the first when it loops", async () => {
    render(() => threeSlides(() => ({ loop: true })));
    await press(dots()[2] as HTMLElement);
    await expect.poll(current).toBe(2);
    dots()[2]?.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect.poll(current).toBe(0);
  });

  it("stops at the last slide when it does not loop", async () => {
    render(() => threeSlides(() => ({})));
    await press(dots()[2] as HTMLElement);
    await expect.poll(current).toBe(2);
    dots()[2]?.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(current()).toBe(2);
  });

  it("moves with ArrowRight and ArrowLeft", async () => {
    render(() => threeSlides(() => ({})));
    dots()[0]?.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect.poll(current).toBe(1);
    await userEvent.keyboard("{ArrowLeft}");
    await expect.poll(current).toBe(0);
  });
});

describe("the dots are tabs", () => {
  it("keeps the shown slide's tab in reach and moves focus with the arrows", async () => {
    render(() => threeSlides(() => ({})));
    expect(screen.getByRole("tablist")).toBeTruthy();
    expect(dots().map((dot) => dot.tabIndex)).toEqual([0, -1, -1]);
    dots()[0]?.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect.poll(() => document.activeElement).toBe(dots()[1]);
    expect(dots().map((dot) => dot.tabIndex)).toEqual([-1, 0, -1]);
  });
});

describe("dots on a picture", () => {
  it("carry the caller's names, and the package's when it gives none", () => {
    const Slides = (props: { named: boolean }) => (
      <Carousel>
        <CarouselContent>
          <CarouselItem>a</CarouselItem>
          <CarouselItem>b</CarouselItem>
        </CarouselContent>
        <CarouselDots
          onPicture
          dotLabel={props.named ? (index, count) => `Size ${index} of ${count}` : undefined}
        />
      </Carousel>
    );
    const names = () => screen.getAllByRole("tab").map((tab) => tab.getAttribute("aria-label"));
    const { unmount } = render(() => <Slides named />);
    expect(names()).toEqual(["Size 1 of 2", "Size 2 of 2"]);
    unmount();
    render(() => <Slides named={false} />);
    expect(names()).toEqual(["Go to slide 1", "Go to slide 2"]);
  });

  it("are 44 px targets", () => {
    render(() => (
      <Carousel>
        <CarouselContent>
          <CarouselItem>a</CarouselItem>
          <CarouselItem>b</CarouselItem>
        </CarouselContent>
        <CarouselDots onPicture />
      </Carousel>
    ));
    for (const tab of screen.getAllByRole("tab")) {
      const box = tab.getBoundingClientRect();
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
    }
  });
});
