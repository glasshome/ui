# AddItem: behaviour contract

Each line is one browser test in `tests/contracts/add-item.contract.test.tsx`, named by its id. Tests read roles, names and `data-*` markers, never classes.

| id | when | then |
|---|---|---|
| A1 | any `shape` | one `button` named by `name`, or by `label` without one; pressing it, by pointer or by Enter, runs `onPress` |
| A2 | every `shape` | the same dashed outline and the same plus; a face is round |
| A3 | `row` | the outline takes a row's icon column, so the word starts where the other rows' words do |
| A4 | `busy` | a spinner takes the plus's place in the same box, the button is `aria-busy` and keeps focus, and pressing it runs nothing |
| A5 | `wide` with a `ratio` | the outline is as high as the `DashboardPreview` beside it |
| A6 | every `shape` | the word stands under the outline; in a `row` it stands beside it |
