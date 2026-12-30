# GlyphTile: behaviour contract

Each line is one browser test in `tests/contracts/glyph-tile.contract.test.tsx`, named by its id. Tests read roles, names, ARIA states, focus and `data-*` markers, never classes. Baseline written on Kobalte before GlyphTile left it.

| id | when | then |
|---|---|---|
| GT1 | mounted | one `group` named by its label holds a `button` per tile named by its label; the picked tile (`data-slot="glyph-tile"`) is `aria-pressed="true"` with `data-pressed`, the others `aria-pressed="false"` |
| GT2 | an unpicked tile is pressed | `onChange` reports its value and it alone is pressed |
| GT3 | the picked tile is pressed | `onChange` reports `null` and no tile is pressed |
| GT4 | ArrowRight or ArrowLeft on a focused tile | focus moves to the next or previous tile, wrapping at the ends; the pick stays |
| GT5 | Home or End | focus moves to the first or last tile |
| GT6 | Tab from before the group | focus lands on the picked tile; a second Tab leaves the group |
| GT7 | Enter or Space on a focused tile | the tile is picked, or cleared when it was picked |
| GT8 | inside a closed shadow root | GT2 holds there too |
| GT9 | `required`, the picked tile is pressed | `onChange` is not called and the tile stays pressed; another tile still moves the pick |
| GT10 | `fill` | the tiles sit in one row, equal in width, and the group does not scroll |
| GT11 | `reason` | the group is described by the line under it; tiles stay focusable and a press still reports its value |
| GT12 | a tile has `name` | its `button` is named by `name` and still shows `label` |
| GT13 | `dimmed` with `describedBy` | the group is greyed and described by the named line elsewhere; it draws no line of its own |
