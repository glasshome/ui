import { type Accessor, createEffect } from "solid-js";

/* A row of segments that scrolls sideways (tabs, a scrolling toggle group):
 * the selected segment stays in view and a clipped edge fades out, so the row
 * reads as "more this way" instead of ending mid-label. */

/** A row that scrolls sideways by itself, with no bar and its items' starts as resting points. */
export const SCROLL_ROW =
  // structural-ok: hides the bar where scrollbar-width is missing (WebKit before 18.2)
  "overflow-x-auto overscroll-x-contain snap-x snap-proximity py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

/** Fades whichever edge the track writes as clipped. */
export const SCROLL_TRACK_FADE =
  "data-[clip-end]:[mask-image:linear-gradient(to_right,black_85%,transparent)] data-[clip-start]:[mask-image:linear-gradient(to_left,black_85%,transparent)] data-[clip-start]:data-[clip-end]:[mask-image:linear-gradient(to_right,transparent,black_15%,black_85%,transparent)]";

/** Marks the ends that are clipped; true when either is. */
function writeClip(list: HTMLElement): boolean {
  const end = list.scrollWidth - list.clientWidth - list.scrollLeft;
  const before = list.toggleAttribute("data-clip-start", list.scrollLeft > 1);
  const after = list.toggleAttribute("data-clip-end", end > 1);
  return before || after;
}

/** Marks the clipped ends of `list` for `SCROLL_TRACK_FADE` as it scrolls, resizes or draws other
 *  `content`, and says whether it is too long for its box. */
export function trackClip(
  list: Accessor<HTMLElement | undefined>,
  content?: Accessor<unknown>,
  onOverflow?: (overflows: boolean) => void,
): void {
  createEffect(
    () => [list(), content?.()] as const,
    ([el]) => {
      if (!el) return;
      const clip = () => {
        const clipped = writeClip(el);
        onOverflow?.(clipped);
      };
      const resize = new ResizeObserver(clip);
      resize.observe(el);
      el.addEventListener("scroll", clip, { passive: true });
      return () => {
        resize.disconnect();
        el.removeEventListener("scroll", clip);
      };
    },
  );
}

/** Centres the segment matching `selected` in `list` whenever `selection` changes; drives
 *  scrollLeft, since scrollIntoView would scroll the page with it. Tracks nothing while `list` is undefined. */
export function trackScroll(
  list: Accessor<HTMLElement | undefined>,
  selected: string,
  selection: Accessor<unknown>,
): void {
  const reveal = (el: HTMLElement) => {
    writeClip(el);
    if (el.scrollWidth <= el.clientWidth) return;
    const item = el.querySelector(selected);
    if (!item) return;
    const track = el.getBoundingClientRect();
    const box = item.getBoundingClientRect();
    const left = el.scrollLeft + (box.left - track.left) - (track.width - box.width) / 2;
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left, behavior: smooth ? "smooth" : "auto" });
  };
  trackClip(list);
  // A frame late: on mount the track has no width yet, and during a press
  // the focus scroll cancels a smooth scroll started in the same task.
  createEffect(
    () => [list(), selection()] as const,
    ([el]) => {
      if (!el) return;
      const frame = requestAnimationFrame(() => reveal(el));
      return () => cancelAnimationFrame(frame);
    },
  );
}
