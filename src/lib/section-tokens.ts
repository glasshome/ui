/* Concentric radius: inner = outer - padding, clamped for tiny --radius themes.
 * The padding term is 3 spacing units, the same number SECTION_PADDING's p-3
 * resolves to, so the two cannot drift apart. */
export const SECTION_OUTER_RADIUS = "rounded-[var(--radius)]";
export const SECTION_INNER_RADIUS = "rounded-[max(0px,calc(var(--radius)-var(--spacing)*3))]";
export const SECTION_PADDING = "p-3";
/* One row on a panel, whatever draws it: its height, and an icon of one size in a column of one
 * width, so every row's words start on one edge. */
export const PANEL_ROW = "min-h-12 py-2";
export const PANEL_ROW_ICON_PX = 20;
export const PANEL_ROW_ICON = "text-muted-foreground me-2";

/* Where a section's rows and controls end: 30rem, or the first column of a pair on a panel. */
export const PANEL_COLUMN = "max-w-[var(--panel-column,30rem)]";
