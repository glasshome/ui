# GroupCard: behaviour contract

Each line is one browser test in `tests/contracts/group-card.contract.test.tsx`, named by its id. Tests read roles, names and ARIA states, never classes.

| id | when | then |
|---|---|---|
| GC1 | mounted | one `link` named by the label points at `href`; the label is its only name |
| GC2 | `current` | the link is `aria-current="page"`; without it the attribute is absent |
| GC3 | a button in `children` is pressed | the button's own handler runs and the page does not navigate |
| GC4 | the link is pressed | the page navigates to `href` |
| GC5 | Tab | focus reaches the link before the button in `children`, then the button |
| GC6 | the `corner` control is pressed | its own handler runs and the page does not navigate |
| GC7 | `live` and a control in the picture is pressed | the picture's control takes the press and the page does not navigate |
