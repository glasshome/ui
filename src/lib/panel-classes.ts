/* What a dialog's parts and a page's panel share: the head's inset, and a scroll area whose
 * reserved scrollbar lies inside the right inset, so its content ends where the head's does. */
export const HEAD_INSET = "shrink-0 px-6 pt-6 pb-3";
export const SCROLL_AREA =
  "gh-scroll min-h-0 overflow-y-auto overscroll-contain [scrollbar-gutter:stable]";
export const SCROLL_INSET =
  "pl-6 pr-[calc(var(--spacing)*6-var(--scrollbar-gutter,var(--scrollbar-w)))]";

/** Overlay scrollbars reserve no gutter, so the right inset subtracts what the platform reserved. */
export function measureGutter(el: HTMLElement): void {
  el.style.setProperty("--scrollbar-gutter", `${el.offsetWidth - el.clientWidth}px`);
}
