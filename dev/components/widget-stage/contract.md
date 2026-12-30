# WidgetStage: behaviour contract

Each line is one browser test in `tests/contracts/widget-stage.contract.test.tsx`, named by its id. Tests read roles, names and `data-*` markers, never classes. The carousel inside keeps its own contract (`Carousel`).

| id | when | then |
|---|---|---|
| C1 | mounted with several sizes | one slide shows, named by its label and its cells; one tab per size, named by `dotsLabel`; the words over the wallpaper say the same as the slide |
| C2 | a swipe, a press on a dot, an arrow key on a dot | the size moves, and the words with it |
| C3 | one size | no dots and no tabs; its words stay |
| C4 | any size | no cell lies under the picture, and the cells round it stand on the dashboard's own grid |
| C5 | any size | the cells fade outwards |
| C6 | `mode` and `onModeChange` | one button, named by `modeLabel`; a press asks for the other mode; the size shown stays; without `onModeChange` there is no button |
| C7 | sizes of different shapes | every picture has the one scale `stageScale` gives for the stage, and stays inside it, at 360 px as on a tablet; it follows when the stage changes size |
| C8 | a white or a black wallpaper, both themes | the words read at 4.5:1 or better |
| C9 | at 360 px | every dot and the day and night button are 44 px targets, and the dots stay inside the stage |
| C10 | at rest | nothing moves and nothing blurs what is behind it |
| C11 | a 60 character label | the words end in an ellipsis with the cells whole beside them |
| C12 | one small size, just under 40rem and at 40rem, with a root of 16 px and of 20 px | its picture stands at 1.2 times its size under 40rem and at 1.7 times from there |
| C13 | keyboard focus on a dot and on the button, over a white and a black wallpaper | the ring shows at 3:1 or better against what lies beside it |
| C14 | a size of zero, less than zero, NaN, infinity or 100000 cells | the stage draws at most the cells large enough to see, whatever the numbers; its picture stays inside it and its words name whole cells |
| C15 | before the stage is measured | the picture has no size, so the first size it is drawn at is its own |
