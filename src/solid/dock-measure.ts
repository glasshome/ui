import { type Accessor, createSignal, onCleanup, onSettled } from "solid-js";

type Size = ResizeObserverSize | undefined;

/** What the dock's scripts need to know of what CSS drew: the strip's length, its pages, and the parts whose size the CSS lengths count. */
export function createDockMeasure(vertical: Accessor<boolean>) {
  let observer: ResizeObserver | undefined;
  let strip: Element | undefined;
  let surface: Element | undefined;
  let surfaceSize: Size;
  const watched = new Map<Element, ResizeObserverOptions | undefined>();
  const dotDrawn = new Map<Element, boolean>();
  const parts = new Map<Element, (size: Size) => void>();
  const pending = new Map<Element, ResizeObserverSize>();
  const [pages, setPages] = createSignal(1, { ownedWrite: true });
  // The strip's length along the dock's axis: width at the bottom, height on a side edge.
  const [viewportSpan, setViewportSpan] = createSignal(0);

  const along = (size: Size) => (vertical() ? size?.blockSize : size?.inlineSize) ?? 0;
  const countPages = () => setPages(Math.max(1, [...dotDrawn.values()].filter(Boolean).length));
  const watch = (el: Element, options?: ResizeObserverOptions) => {
    watched.set(el, options);
    observer?.observe(el, options);
  };
  // A ref cannot register a cleanup; called as the element renders, its owner holds the cleanup.
  const watchedRef = (attach: (el: Element) => void, drop: (el: Element) => void) => {
    let el: Element | undefined;
    onCleanup(() => {
      if (!el) return;
      watched.delete(el);
      observer?.unobserve(el);
      drop(el);
    });
    return (node: Element) => {
      el = node;
      attach(node);
      watch(node, { box: "border-box" });
    };
  };
  const dotRef = () =>
    watchedRef(
      (el) => dotDrawn.set(el, false),
      (el) => {
        dotDrawn.delete(el);
        countPages();
      },
    );
  // The observer answers a frame after a part is drawn, and that frame would show it with no room.
  const readPart = (el: Element) => {
    const { width, height } = el.getBoundingClientRect();
    if (width > 0) parts.get(el)?.({ inlineSize: width, blockSize: height });
  };
  const partRef = (set: (size: Size) => void) => {
    let part: Element | undefined;
    if (observer)
      onSettled(() => {
        if (part) readPart(part);
      });
    return watchedRef(
      (el) => {
        part = el;
        parts.set(el, set);
      },
      (el) => {
        part = undefined;
        parts.delete(el);
        pending.delete(el);
        set(undefined);
      },
    );
  };
  onSettled(() => {
    let frame = 0;
    observer = new ResizeObserver((entries) => {
      let dots = false;
      for (const entry of entries) {
        const [content] = entry.contentBoxSize;
        const [border] = entry.borderBoxSize;
        if (!content || !border) continue;
        if (entry.target === surface) surfaceSize = border;
        else if (entry.target === strip) setViewportSpan(along(content));
        else if (dotDrawn.has(entry.target)) {
          dotDrawn.set(entry.target, border.inlineSize > 0 && border.blockSize > 0);
          dots = true;
        } else pending.set(entry.target, border);
      }
      if (dots) countPages();
      if (pending.size === 0) return;
      // A part resizes the strip, which other observers on the page watch: inside this callback that is a resize loop.
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        for (const [el, size] of pending) parts.get(el)?.(size);
        pending.clear();
      });
    });
    for (const [el, options] of watched) observer.observe(el, options);
    for (const el of parts.keys()) readPart(el);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  });

  return {
    along,
    pages,
    viewportSpan,
    surfaceSize: () => surfaceSize,
    surfaceRef: (el: Element) => {
      surface = el;
      watch(el, { box: "border-box" });
    },
    stripRef: (el: Element) => {
      strip = el;
      watch(el);
    },
    dotRef,
    partRef,
  };
}
