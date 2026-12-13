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

/** Holds motion while any finite CSS animation runs under `root`, each for at most `capMs`, and from the moment a layer lands in it. */
export function holdWhileAnimating(root: Node, capMs = PRESENCE_TIMEOUT_MS): () => void {
  const running = new Map<Animation, () => void>();
  const onStart = (e: Event) => {
    if (!(e.target instanceof Element)) return;
    for (const animation of e.target.getAnimations()) {
      if (running.has(animation)) continue;
      if (animation.effect?.getComputedTiming().iterations === Number.POSITIVE_INFINITY) continue;
      const release = holdMotion();
      const done = () => {
        clearTimeout(cap);
        if (running.delete(animation)) release();
      };
      const cap = setTimeout(done, capMs);
      running.set(animation, done);
      animation.finished.then(done, done);
    }
  };
  // A landing layer's first frames render before its animationstart reaches here, so they hold until two frames on.
  const landed = new MutationObserver((records) => {
    if (!records.some((r) => r.addedNodes.length > 0)) return;
    const release = holdMotion();
    requestAnimationFrame(() => requestAnimationFrame(release));
  });
  landed.observe(root, { childList: true });
  root.addEventListener("animationstart", onStart, { capture: true });
  return () => {
    landed.disconnect();
    root.removeEventListener("animationstart", onStart, { capture: true });
    for (const done of [...running.values()]) done();
  };
}
