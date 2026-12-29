/**
 * Keeps `--scrollbar-gutter` on the page's root at the width a dialog's body really reserves
 * (none under overlay scrollbars), so a dialog or sheet opens with its right inset already true
 * and has no second layout. Call it once as the page starts.
 */
export function publishScrollbarGutter(): void {
  const probe = document.createElement("div");
  probe.className = "gh-scroll";
  probe.setAttribute("aria-hidden", "true");
  Object.assign(probe.style, {
    position: "fixed",
    top: "0",
    left: "0",
    width: "50px",
    height: "50px",
    overflowY: "auto",
    scrollbarGutter: "stable",
    visibility: "hidden",
    pointerEvents: "none",
  });
  // An observer reads the size the page's own layout gave, so the probe forces none.
  new ResizeObserver((entries) => {
    const entry = entries.at(-1);
    const outer = entry?.borderBoxSize[0]?.inlineSize;
    if (entry && outer !== undefined)
      document.documentElement.style.setProperty(
        "--scrollbar-gutter",
        `${outer - entry.contentRect.width}px`,
      );
  }).observe(probe);
  document.body.append(probe);
}
