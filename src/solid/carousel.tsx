import {
  type Accessor,
  type Component,
  createContext,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  onSettled,
  type ParentComponent,
  untrack,
  omit,
  Repeat,
} from "solid-js";
import { focusedIn, focusWithoutTracking } from "../lib/behavior/focus-scope.js";
import { useRequired } from "../lib/context.js";
import { type ComponentProps } from "@solidjs/web";
import {
  CAROUSEL_DOT_ON_PICTURE,
  CAROUSEL_DOTS,
  CAROUSEL_DOTS_ON_PICTURE,
  CAROUSEL_VIEWPORT,
  type CarouselTransition,
  carouselDot,
} from "../lib/carousel-classes.js";
import { claimKeys, holdClaim } from "../lib/behavior/claims.js";
import { cn } from "../lib/utils.js";
import { useUiText } from "./locale.js";

const CAROUSEL_CLAIM = claimKeys(["ArrowLeft", "ArrowRight"]);
const RELEASE_CLICK_CLAIM = "prevent:click stop:click";
const DRAG_START_CLAIM = "prevent:dragstart";
const DEAD_ZONE_PX = 8;
const SWIPE_PX = 40;

type Direction = 1 | -1;
const DIRECTION_NAMES: Record<number, string | undefined> = { 1: "next", [-1]: "prev" };

interface CarouselContextProps {
  orientation: Accessor<"horizontal" | "vertical">;
  transition: Accessor<CarouselTransition>;
  selected: Accessor<number>;
  previous: Accessor<number>;
  loop: Accessor<boolean>;
  direction: Accessor<Direction | undefined>;
  drag: Accessor<number | undefined>;
  landing: Accessor<number>;
  slideCount: Accessor<number>;
  slides: Accessor<readonly Element[]>;
  settle: () => void;
  setTrack: (el: HTMLDivElement) => void;
  addSlide: (el: Element) => void;
  removeSlide: (el: Element) => void;
  scrollTo: (index: number) => void;
  startDrag: (e: PointerEvent, el: HTMLElement) => void;
}

const CarouselContext = createContext<CarouselContextProps>();

function useCarousel() {
  return useRequired(CarouselContext, "Carousel parts", "Carousel");
}

const wrap = (index: number, count: number) => ((index % count) + count) % count;

/** A loop goes the shorter way round, forward on a tie; otherwise the way the index moves. */
const wayTo = (from: number, to: number, count: number, loop: boolean): Direction => {
  if (!loop) return to > from ? 1 : -1;
  return wrap(to - from, count) <= count / 2 ? 1 : -1;
};

const Carousel: ParentComponent<
  Omit<ComponentProps<"div">, "onChange"> & {
    loop?: boolean;
    orientation?: "horizontal" | "vertical";
    transition?: CarouselTransition;
    /** Advance every N ms. Ignored under prefers-reduced-motion. */
    autoplay?: number;
    /** The selected slide; a change moves to it. */
    value?: number;
    onChange?: (index: number) => void;
  }
> = (props) => {
  const rest = omit(
    props,
    "class",
    "children",
    "loop",
    "orientation",
    "transition",
    "autoplay",
    "value",
    "onChange",
  );
  const orientation = () => props.orientation ?? "horizontal";
  const transition = () => props.transition ?? "slide";
  const text = useUiText();
  const [track, setTrack] = createSignal<HTMLDivElement>();
  const [slides, setSlides] = createSignal<readonly Element[]>([]);
  const [chosen, setChosen] = createSignal(untrack(() => props.value ?? 0));
  const [previous, setPrevious] = createSignal(-1);
  const [direction, setDirection] = createSignal<Direction>();
  const [drag, setDrag] = createSignal<number>();
  const [landing, setLanding] = createSignal(0);
  const [hovered, setHovered] = createSignal(false);
  const [focused, setFocused] = createSignal(false);
  const [pressed, setPressed] = createSignal(false);
  const slideCount = () => slides().length;
  const selected = createMemo(() => {
    const count = slideCount();
    if (count === 0) return 0;
    return props.loop ? wrap(chosen(), count) : Math.max(0, Math.min(chosen(), count - 1));
  });

  const addSlide = (el: Element) =>
    setSlides((list) => {
      const known = new Set([...list, el]);
      const inTrack = [...(track()?.children ?? [])].filter((child) => known.has(child));
      return inTrack.length === known.size ? inTrack : [...list, el];
    });
  const removeSlide = (el: Element) => setSlides((list) => list.filter((slide) => slide !== el));

  const go = (target: number, toward?: Direction, from = 0) =>
    untrack(() => {
      const count = slideCount();
      if (count === 0) return;
      const loop = props.loop ?? false;
      if (!loop && (target < 0 || target >= count)) return;
      const next = wrap(target, count);
      const current = selected();
      if (next === current) return;
      setLanding(from);
      setDirection(toward ?? wayTo(current, next, count, loop));
      setPrevious(current);
      setChosen(next);
      props.onChange?.(next);
    });
  const scrollTo = (index: number) => go(index);
  const step = (by: Direction, from = 0) => go(untrack(selected) + by, by, from);

  createEffect(
    () => props.value,
    (value) => {
      if (value === undefined) return;
      const count = untrack(slideCount);
      // Kept for the slides still to register: selected clamps or wraps it until they do.
      if (count === 0 || (!props.loop && value >= count)) setChosen(value);
      else go(value);
    },
  );
  const settle = () => {
    setDirection(undefined);
    setLanding(0);
  };

  const autoplay = createMemo(() => {
    const delay = props.autoplay;
    if (!delay || hovered() || focused() || pressed() || slideCount() < 2) return undefined;
    return delay;
  });
  createEffect(
    () => [autoplay(), selected()] as const,
    ([delay]) => {
      if (!delay || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const timer = setTimeout(
        () =>
          go(
            untrack(() => wrap(selected() + 1, slideCount())),
            1,
          ),
        delay,
      );
      return () => clearTimeout(timer);
    },
  );

  let ending: (() => void) | undefined;
  onCleanup(() => ending?.());
  const startDrag = (down: PointerEvent, el: HTMLElement) => {
    if (!down.isPrimary || down.button !== 0 || slideCount() < 2) return;
    ending?.();
    // A finger is captured where it pressed; a mouse or pen is heard wherever it goes.
    const hears: EventTarget = down.pointerType === "touch" ? el : el.ownerDocument;
    const ours = (e: PointerEvent) => e.pointerId === down.pointerId;
    const horizontal = orientation() === "horizontal";
    const along = (e: PointerEvent) =>
      horizontal ? e.clientX - down.clientX : e.clientY - down.clientY;
    const across = (e: PointerEvent) =>
      horizontal ? e.clientY - down.clientY : e.clientX - down.clientX;
    let release: (() => void) | undefined;
    const move = (e: PointerEvent) => {
      if (!ours(e)) return;
      // A release something stopped before it reached us: a mouse or pen moving with no button held.
      if (e.pointerType !== "touch" && e.buttons === 0) return end();
      const by = along(e);
      if (drag() === undefined) {
        if (Math.abs(by) < DEAD_ZONE_PX) return;
        if (Math.abs(across(e)) > Math.abs(by)) return end();
        // Held from the move: a widget in a Worker hears the release after its click has gone.
        release = holdClaim(el, RELEASE_CLICK_CLAIM);
        try {
          el.setPointerCapture(down.pointerId);
        } catch {
          /* pointer already released */
        }
        settle();
      }
      setDrag(by);
    };
    const up = (e: PointerEvent) => {
      if (!ours(e)) return;
      const by = drag() ?? 0;
      end();
      if (Math.abs(by) >= SWIPE_PX) step(by < 0 ? 1 : -1, by);
    };
    const swallow = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };
    const cancel = (e: PointerEvent) => {
      if (ours(e)) end();
    };
    // A finger's implicit capture on the pressed slide moves to the viewport, and that slide's loss bubbles here.
    const lost = (e: PointerEvent) => {
      if (ours(e) && e.target === el) end();
    };
    const end = () => {
      hears.removeEventListener("pointermove", move as EventListener);
      hears.removeEventListener("pointerup", up as EventListener);
      hears.removeEventListener("pointercancel", cancel as EventListener);
      el.removeEventListener("lostpointercapture", lost);
      ending = undefined;
      setPressed(false);
      setDrag(undefined);
      if (!release) return;
      release();
      release = undefined;
      el.addEventListener("click", swallow, { capture: true, once: true });
      setTimeout(() => el.removeEventListener("click", swallow, { capture: true }), 0);
    };
    ending = end;
    setPressed(true);
    hears.addEventListener("pointermove", move as EventListener);
    hears.addEventListener("pointerup", up as EventListener);
    hears.addEventListener("pointercancel", cancel as EventListener);
    el.addEventListener("lostpointercapture", lost);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    }
  };

  return (
    <CarouselContext
      value={{
        orientation,
        transition,
        selected,
        previous,
        loop: () => props.loop ?? false,
        direction,
        drag,
        landing,
        slideCount,
        slides,
        settle,
        setTrack,
        addSlide,
        removeSlide,
        scrollTo,
        startDrag,
      }}
    >
      {/* biome-ignore lint/a11y/useSemanticElements: role=region + aria-roledescription is the canonical ARIA carousel pattern; section would change document outline semantics. */}
      <div
        onKeyDown={handleKeyDown}
        onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocusIn={(e) => setFocused(!!track()?.contains(e.target as Node))}
        onFocusOut={() => setFocused(false)}
        data-claim={CAROUSEL_CLAIM}
        class={cn("relative", props.class)}
        role="region"
        aria-roledescription={text("ui.carousel.role")}
        data-slot="carousel"
        {...rest}
      >
        {props.children}
      </div>
    </CarouselContext>
  );
};

const CarouselContent: Component<ComponentProps<"div">> = (props) => {
  const rest = omit(props, "class");
  const { setTrack, orientation, transition, direction, drag, landing, settle, startDrag } =
    useCarousel();
  let viewport: HTMLDivElement | undefined;
  let track: HTMLDivElement | undefined;
  onSettled(() => {
    if (viewport) return holdClaim(viewport, DRAG_START_CLAIM);
  });
  createEffect(
    () => drag() ?? landing(),
    (offset) => {
      if (offset) track?.style.setProperty("--carousel-drag", `${offset}px`);
      else track?.style.removeProperty("--carousel-drag");
    },
  );

  return (
    <div
      ref={viewport}
      class={cn(CAROUSEL_VIEWPORT, orientation() === "horizontal" ? "touch-pan-y" : "touch-pan-x")}
      data-slot="carousel-content"
      onPointerDown={(e) => viewport && startDrag(e, viewport)}
      onDragStart={(e) => e.preventDefault()}
    >
      <div
        ref={(el) => {
          track = el;
          setTrack(el);
        }}
        class={props.class}
        data-slot="carousel-track"
        data-transition={transition()}
        data-orientation={orientation()}
        data-dir={DIRECTION_NAMES[direction() ?? 0]}
        data-dragging={drag() === undefined ? undefined : ""}
        onAnimationEnd={(e) => {
          const slide = e.target as Element;
          if (slide.parentElement === e.currentTarget && slide.hasAttribute("data-selected"))
            settle();
        }}
        {...rest}
      />
    </div>
  );
};

const CarouselItem: Component<ComponentProps<"div">> = (props) => {
  const rest = omit(props, "class");
  const { slides, selected, previous, loop, drag, transition, addSlide, removeSlide } =
    useCarousel();
  const text = useUiText();
  let el: HTMLDivElement | undefined;
  onSettled(() => {
    const node = el;
    if (!node) return;
    addSlide(node);
    return () => removeSlide(node);
  });
  const index = () => (el ? slides().indexOf(el) : -1);
  const peek = () => {
    const by = drag();
    const count = slides().length;
    if (!by || count < 2) return undefined;
    const target = selected() + (by < 0 ? 1 : -1);
    if (!loop() && (target < 0 || target >= count)) return undefined;
    if (index() !== wrap(target, count)) return undefined;
    return by < 0 ? "next" : "prev";
  };

  return (
    // biome-ignore lint/a11y/useSemanticElements: role=group + aria-roledescription=slide is the canonical ARIA carousel slide; no HTML element maps to group.
    <div
      ref={el}
      role="group"
      aria-roledescription={text("ui.carousel.slide-role")}
      data-slot="carousel-item"
      data-selected={index() === selected() ? "" : undefined}
      data-prev={index() === previous() && index() !== selected() ? "" : undefined}
      data-peek={peek()}
      class={cn("min-w-0", transition() === "wipe" && "carousel-wipe", props.class)}
      {...rest}
    />
  );
};

type CarouselDotsProps = ComponentProps<"div"> & {
  /** Names a dot, counted from 1; "Go to slide 2" when left out. */
  dotLabel?: (index: number, count: number) => string;
  /** The dots lie on a picture: white with a dark edge, each a target 44 px high and up to 44 px wide, never under 24. */
  onPicture?: boolean;
};

/** Slide indicators, a tab per slide. Stays in sync with drag, autoplay, and prev/next alike. */
const CarouselDots: Component<CarouselDotsProps> = (props) => {
  const rest = omit(props, "class", "dotLabel", "onPicture");
  const { selected, slideCount, scrollTo } = useCarousel();
  const text = useUiText();
  let row: HTMLDivElement | undefined;
  // Arrow keys move the slide; focus follows it, so the tab in reach is always the shown one.
  createEffect(selected, (index) => {
    if (!row) return;
    const at = focusedIn(row);
    if (!at || !row.contains(at)) return;
    focusWithoutTracking(row.querySelectorAll<HTMLElement>('[role="tab"]')[index], {
      preventScroll: false,
    });
  });

  return (
    <div
      ref={row}
      role="tablist"
      class={cn(props.onPicture ? CAROUSEL_DOTS_ON_PICTURE : CAROUSEL_DOTS, props.class)}
      data-slot="carousel-dots"
      {...rest}
    >
      <Repeat count={slideCount()}>
        {(i) => (
          <button
            type="button"
            role="tab"
            data-slot="carousel-dot"
            data-active={selected() === i ? "" : undefined}
            aria-label={
              props.dotLabel?.(i + 1, slideCount()) ??
              text("ui.carousel.go-to-slide", { index: i + 1 })
            }
            aria-selected={selected() === i ? "true" : "false"}
            tabindex={selected() === i ? 0 : -1}
            class={props.onPicture ? CAROUSEL_DOT_ON_PICTURE : carouselDot(selected() === i)}
            onClick={() => scrollTo(i)}
          />
        )}
      </Repeat>
    </div>
  );
};

export { Carousel, CarouselContent, CarouselDots, CarouselItem, type CarouselTransition };
