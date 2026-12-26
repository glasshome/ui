import { type ComponentProps, type JSX } from "@solidjs/web";
import { createMemo, createSignal, For, omit, onSettled, Show } from "solid-js";
import { STAGE_CELL, spanHeight, spanWidth, stageCells, stageScale } from "../lib/stage-scale.js";
import { cn } from "../lib/utils.js";
import { Button } from "./button.js";
import { Carousel, CarouselContent, CarouselDots, CarouselItem } from "./carousel.js";
import { Icon } from "./icon.js";

export type StageMode = "day" | "night";

export interface StageSize {
  /** What this size shows, "Colour" for one; its cells follow. Empty leaves the cells alone. */
  label: string;
  /** Cells across and down. */
  w: number;
  h: number;
  picture: JSX.Element;
}

export type WidgetStageProps = Omit<ComponentProps<"div">, "children" | "onChange" | "style"> & {
  sizes: StageSize[];
  /** Covers the stage: the home's own wallpaper, for the mode shown. */
  wallpaper?: JSX.Element;
  mode?: StageMode;
  /** Names a dot, counted from 1. */
  dotsLabel?: (index: number, count: number) => string;
} & (
    | {
        /** Draws the day and night button, and takes the mode it leads to. */
        onModeChange: (mode: StageMode) => void;
        /** Names that button by what a press does next. */
        modeLabel: string;
      }
    | { onModeChange?: undefined; modeLabel?: undefined }
  );

/* In rem: the button's inset, its height and as much under it; and the width from which a stage is a wide one. */
const BUTTONS = 4.25;
const WIDE = 40;
const CAP = { narrow: 1.2, wide: 1.7 };
/* In px as drawn: a smaller cell is a smudge, and there can be any number of them. */
const SMALLEST_CELL = 2;
/* A phone's stage, until the real one is measured. */
const UNMEASURED = { width: 390, height: 400 };

const STAGE = "group/widget-stage isolate h-100 overflow-hidden";
const WALL =
  "absolute inset-0 -z-10 after:absolute after:inset-0 after:bg-[linear-gradient(rgb(0_0_0/0)_55%,rgb(0_0_0/0.01)_62%,rgb(0_0_0/0.03)_69%,rgb(0_0_0/0.06)_77%,rgb(0_0_0/0.09)_86%,rgb(0_0_0/0.12))] [&>*]:size-full [&_img]:size-full [&_img]:object-cover";
const LATTICE =
  "pointer-events-none absolute top-1/2 left-1/2 grid -translate-1/2 [mask-image:radial-gradient(closest-side,#000_50%,rgb(0_0_0/0.82)_62%,rgb(0_0_0/0.55)_74%,rgb(0_0_0/0.25)_86%,rgb(0_0_0/0.07)_94%,transparent)]";
const CELL =
  "rounded-[12%] bg-white/10 ring-1 ring-white/14 ring-inset group-data-[mode=day]/widget-stage:bg-white/22 group-data-[mode=day]/widget-stage:ring-white/45";
const PICTURE =
  "relative shrink-0 drop-shadow-[0_18px_30px_rgb(0_0_0/0.4)] [&_img]:size-full [&_img]:object-contain [&>*]:size-full";
/* Dark enough by itself to carry white words over a white wallpaper. */
const ON_WALL = "bg-[rgb(10_12_18/0.66)] text-white";
const MODE = `absolute end-3 top-3 z-10 rounded-full ${ON_WALL} hover:bg-[rgb(10_12_18/0.8)] hover:text-white dark:hover:bg-[rgb(10_12_18/0.8)] ring-1 ring-white/20 ring-inset focus-visible:ring-[3px] focus-visible:ring-white`;

const px = (length: number) => `calc(var(--stage-scale) * ${length}px)`;
const cellsText = (size: StageSize) => `${stageCells(size.w)} × ${stageCells(size.h)}`;
const sizeName = (size: StageSize) => [size.label, cellsText(size)].filter(Boolean).join(" ");

/** The cells round a widget of `w` by `h`, as grid places; the ones under it are left out. */
function ring(w: number, h: number): { column: number; row: number }[] {
  const across = Array.from({ length: w + 2 }, (_, i) => i + 1);
  const down = Array.from({ length: h }, (_, i) => i + 2);
  return [
    ...across.map((column) => ({ column, row: 1 })),
    ...down.flatMap((row) => [
      { column: 1, row },
      { column: w + 2, row },
    ]),
    ...across.map((column) => ({ column, row: h + 2 })),
  ];
}

function Lattice(props: { w: number; h: number }) {
  return (
    <div
      data-slot="widget-stage-lattice"
      aria-hidden="true"
      class={LATTICE}
      style={{
        "grid-template-columns": `repeat(${props.w + 2}, ${px(STAGE_CELL.width)})`,
        "grid-template-rows": `repeat(${props.h + 2}, ${px(STAGE_CELL.height)})`,
        gap: px(STAGE_CELL.gap),
      }}
    >
      <For each={ring(props.w, props.h)}>
        {(place) => (
          <span
            data-slot="widget-stage-cell"
            class={CELL}
            style={{ "grid-area": `${place.row} / ${place.column}` }}
          />
        )}
      </For>
    </div>
  );
}

/** A widget's sizes on the home's wallpaper, one at a time and all at one scale, in the gap its cells leave. */
export function WidgetStage(props: WidgetStageProps) {
  const rest = omit(
    props,
    "sizes",
    "wallpaper",
    "mode",
    "onModeChange",
    "modeLabel",
    "dotsLabel",
    "class",
  );
  const [box, setBox] = createSignal(UNMEASURED);
  const [rem, setRem] = createSignal(16);
  const [index, setIndex] = createSignal(0);
  let content: HTMLDivElement | undefined;
  let oneRem: HTMLSpanElement | undefined;
  onSettled(() => {
    if (!content || !oneRem) return;
    const observer = new ResizeObserver((entries) => {
      for (const { target, contentRect } of entries) {
        const { width, height } = contentRect;
        if (target === oneRem) setRem(width);
        else setBox({ width, height });
      }
    });
    observer.observe(content);
    observer.observe(oneRem);
    return () => observer.disconnect();
  });
  const scale = createMemo(() =>
    stageScale(
      props.sizes,
      { ...box(), top: BUTTONS * rem() },
      box().width < WIDE * rem() ? CAP.narrow : CAP.wide,
    ),
  );
  const shown = () => props.sizes[Math.min(index(), props.sizes.length - 1)];
  const night = () => props.mode === "night";
  return (
    <Carousel
      data-slot="widget-stage"
      data-mode={props.mode ?? "day"}
      class={cn(STAGE, props.class)}
      style={{ "--stage-scale": scale() }}
      onChange={setIndex}
      {...rest}
    >
      <Show when={props.wallpaper}>
        {(wallpaper) => (
          <div data-slot="widget-stage-wallpaper" aria-hidden="true" class={WALL}>
            {wallpaper()}
          </div>
        )}
      </Show>
      <div ref={content} class="absolute inset-0">
        <span ref={oneRem} class="invisible absolute size-[1rem]" />
        <CarouselContent class="h-full">
          <For each={props.sizes} keyed={false}>
            {(size) => (
              <CarouselItem
                aria-label={sizeName(size())}
                class="relative flex items-center justify-center"
              >
                <Show when={scale() * STAGE_CELL.height >= SMALLEST_CELL}>
                  <Lattice w={stageCells(size().w)} h={stageCells(size().h)} />
                </Show>
                <div
                  data-slot="widget-stage-picture"
                  class={PICTURE}
                  style={{
                    width: px(spanWidth(stageCells(size().w))),
                    height: px(spanHeight(stageCells(size().h))),
                  }}
                >
                  {size().picture}
                </div>
              </CarouselItem>
            )}
          </For>
        </CarouselContent>
      </div>
      <Show when={props.onModeChange}>
        {(change) => (
          <Button
            variant="ghost"
            size="icon-lg"
            data-slot="widget-stage-mode"
            aria-label={props.modeLabel}
            class={MODE}
            onClick={() => change()(night() ? "day" : "night")}
          >
            <Icon icon={night() ? "lucide:sun" : "lucide:moon"} />
          </Button>
        )}
      </Show>
      <div class="pointer-events-none absolute inset-x-3 bottom-0 flex flex-col items-center">
        <Show when={shown()}>
          {(size) => (
            <span
              data-slot="widget-stage-label"
              aria-hidden="true"
              class={cn(
                "flex max-w-full items-baseline gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
                ON_WALL,
                props.sizes.length > 1 ? "-mb-3" : "mb-4",
              )}
            >
              <Show when={size().label}>
                <span class="truncate">{size().label}</span>
              </Show>
              <span class="shrink-0 font-medium text-white/80 tabular-nums">
                {cellsText(size())}
              </span>
            </span>
          )}
        </Show>
        <Show when={props.sizes.length > 1}>
          <CarouselDots
            onPicture
            dotLabel={props.dotsLabel}
            class="pointer-events-auto max-w-full"
          />
        </Show>
      </div>
    </Carousel>
  );
}
