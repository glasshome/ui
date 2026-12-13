import { PRESENCE_TIMEOUT_MS } from "./behavior/presence.js";

export const SCROLL_SETTLE_MS = 500;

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

/** Holds motion from the first scroll on `target` until no finger is down and it has been still for `settleMs`. */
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
    if (release && fingers === 0) timer = setTimeout(end, settleMs);
  };
  const onScroll = () => {
    release ??= holdMotion();
    wait();
  };
  const onTouchStart = (e: Event) => {
    fingers = (e as TouchEvent).touches.length;
    clearTimeout(timer);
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

export const ANIMATION_SETTLE_MS = 100;

const STARTS = ["animationstart", "transitionrun"] as const;
const ENDS = ["animationend", "animationcancel", "transitionend", "transitioncancel"] as const;

/** Holds motion while a finite CSS animation or transition runs in `root`, until `settleMs` after the last one ends, for at most `capMs`. */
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
