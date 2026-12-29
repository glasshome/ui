import { watchMotion } from "./behavior/presence.js";
import { MOTION_EXIT_MS } from "./motion-classes.js";

/** On a modal's panel from the end of its open animation; the widget realm carries it out of a sealed widget. */
export const COVERING_ATTR = "data-covering";

// A bare `data-covered` would share its restyle with any widget sheet that uses the word.
const COVERED_ATTR = "data-page-covered";

let covers = 0;
const pageRoot = () => document.querySelector("[data-page]");

/** Pauses the page's ambient loops while a modal covers it: one attribute on the app's [data-page] root, never on html. Returns the release. */
export function coverPage(): () => void {
  covers++;
  if (covers === 1) pageRoot()?.setAttribute(COVERED_ATTR, "");
  let released = false;
  return () => {
    if (released) return;
    released = true;
    covers--;
    if (covers === 0) pageRoot()?.removeAttribute(COVERED_ATTR);
  };
}

/** A modal panel covers the page from now until the returned release runs. */
export function coverNow(panel: Element): () => void {
  panel.setAttribute(COVERING_ATTR, "");
  const release = coverPage();
  return () => {
    panel.removeAttribute(COVERING_ATTR);
    release();
  };
}

/** A modal panel covers the page once its open animation ends, if it is still open then, until the returned release runs. */
export function coverOnceOpen(panel: Element, open: () => boolean): () => void {
  let release: (() => void) | undefined;
  let done = false;
  const stop = watchMotion(panel, MOTION_EXIT_MS.sheet, () => {
    if (done || !open()) return;
    release = coverNow(panel);
  });
  return () => {
    if (done) return;
    done = true;
    stop();
    release?.();
  };
}
