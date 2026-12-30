# PreviewStage: behaviour contract

Each line is one browser test in `tests/contracts/preview-stage.contract.test.tsx`, named by its id. Tests read roles, names and `data-*` markers, never classes. The day and night button is `WidgetStage`'s and is held to contrast there.

| id | when | then |
|---|---|---|
| C1 | mounted with a preview | one group, named by `aria-label`, holds it; without `wallpaper`, `onModeChange` or `controls` nothing stands in their place |
| C2 | a preview sized in `cqw` and `cqh` | it stands in the middle, clear of the day and night button and of the controls, at 360 px as on a tablet |
| C3 | a preview taller than the stage | it scrolls inside the stage from its top edge to its bottom one, by keyboard too; one that fits is no stop for the keyboard |
| C4 | `mode` and `onModeChange` | one button, named by `modeLabel`; a press asks for the other mode |
| C5 | `controls` at 360 px | they stay inside the stage and take presses, and the preview scrolls behind them |
| C6 | at rest | nothing moves and the stage blurs nothing |
