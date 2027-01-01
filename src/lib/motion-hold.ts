import { PRESENCE_TIMEOUT_MS } from "./behavior/presence-timing.js";

export const SCROLL_SETTLE_MS = 500;
// A touch whose target leaves the DOM never sends its touchend to window.
export const FINGER_STILL_MS = 2000;

let holds = 0;
let moving: CSSStyleSheet | undefined;

// A sheet, never an attribute: the page's html and body stay as they were, and only .glass-backdrop restyles.
function movingSheet(): CSSStyleSheet {
  if (!moving) {
    moving = new CSSStyleSheet();
    moving.replaceSync(".glass-backdrop { opacity: 0; transition: none; }");
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, moving];
  }
  return moving;
}

/** Holds the page as moving until the returned release runs; every .glass-backdrop snaps off meanwhile and fades back after. */
export function holdMotion(): () => void {
  if (holds++ === 0) movingSheet().disabled = false;
  let held = true;
  return () => {
    if (!held) return;
    held = false;
    if (--holds === 0) movingSheet().disabled = true;
  };
}

// What scrolls then is the modal. Read off the page, since the app and ./solid each carry a copy of this package's modules.
const pageStandsCovered = () => document.querySelector("[data-page][data-page-covered]") !== null;

/** Holds motion from the first scroll on `target`, while no modal covers the page, until no finger is down and it has been still for `settleMs`. */
export function holdWhileScrolling(target: EventTarget, settleMs = SCROLL_SETTLE_MS): () => void {
  let release: (() => void) | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let fingers = 0;
  const end = () => {
    release?.();
    release = undefined;
  };
  const wait = () => {
    clearTimeout(timer);
    if (release) timer = setTimeout(end, fingers === 0 ? settleMs : FINGER_STILL_MS);
  };
  const onScroll = () => {
    if (!release && pageStandsCovered()) return;
    release ??= holdMotion();
    wait();
  };
  const onTouchStart = (e: Event) => {
    fingers = (e as TouchEvent).touches.length;
    wait();
  };
  const onTouchEnd = (e: Event) => {
    fingers = (e as TouchEvent).touches.length;
    wait();
  };
  const passive = { passive: true, capture: true } as const;
  target.addEventListener("scroll", onScroll, passive);
  window.addEventListener("touchstart", onTouchStart, passive);
  window.addEventListener("touchend", onTouchEnd, passive);
  window.addEventListener("touchcancel", onTouchEnd, passive);
  return () => {
    clearTimeout(timer);
    end();
    target.removeEventListener("scroll", onScroll, passive);
    window.removeEventListener("touchstart", onTouchStart, passive);
    window.removeEventListener("touchend", onTouchEnd, passive);
    window.removeEventListener("touchcancel", onTouchEnd, passive);
  };
}

const ANIMATION_SETTLE_MS = 100;

const STARTS = ["animationstart"] as const;
const ENDS = ["animationend", "animationcancel"] as const;

/** Holds motion while a finite CSS keyframe animation (a layer's open or close, never a control's transition) runs in `root`, until `settleMs` after the last one ends, for at most `capMs`. */
export function holdWhileAnimating(
  root: Node & DocumentOrShadowRoot,
  settleMs = ANIMATION_SETTLE_MS,
  capMs = PRESENCE_TIMEOUT_MS,
): () => void {
  let release: (() => void) | undefined;
  let settle: ReturnType<typeof setTimeout> | undefined;
  let cap: ReturnType<typeof setTimeout> | undefined;
  const moving = () =>
    root
      .getAnimations()
      .some(
        (a) =>
          a instanceof CSSAnimation &&
          a.playState === "running" &&
          a.effect?.getComputedTiming().iterations !== Number.POSITIVE_INFINITY,
      );
  const end = () => {
    clearTimeout(settle);
    clearTimeout(cap);
    release?.();
    release = undefined;
  };
  const check = () => {
    clearTimeout(settle);
    if (moving()) {
      if (!release) {
        release = holdMotion();
        cap = setTimeout(end, capMs);
      }
    } else if (release) settle = setTimeout(() => (moving() ? check() : end()), settleMs);
  };
  const options = { capture: true, passive: true } as const;
  for (const type of [...STARTS, ...ENDS]) root.addEventListener(type, check, options);
  return () => {
    for (const type of [...STARTS, ...ENDS]) root.removeEventListener(type, check, options);
    end();
  };
}

const MARK_HANDOFF_MS = 400;

/** Holds motion from the moment an element under `root` gains `attribute` until the next animation starts in `next`, or `capMs` passes. */
export function holdFromMark(
  root: Node,
  attribute: string,
  next: EventTarget,
  capMs = MARK_HANDOFF_MS,
): () => void {
  let pending: (() => void) | undefined;
  const marked = new MutationObserver((records) => {
    if (pending) return;
    if (!records.some((r) => r.target instanceof Element && r.target.hasAttribute(attribute)))
      return;
    const release = holdMotion();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const done = () => {
      clearTimeout(timer);
      next.removeEventListener("animationstart", done, true);
      pending = undefined;
      release();
    };
    timer = setTimeout(done, capMs);
    // Registered after the next root's own holdWhileAnimating, which takes its hold first.
    next.addEventListener("animationstart", done, true);
    pending = done;
  });
  marked.observe(root, { subtree: true, attributeFilter: [attribute] });
  return () => {
    marked.disconnect();
    pending?.();
  };
}
