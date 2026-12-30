# InfoStrip: behaviour contract

Each line is one browser test in `tests/contracts/info-strip.contract.test.tsx`, named by its id. Tests read roles, names and `data-*` markers, never classes.

| id | when | then |
|---|---|---|
| C1 | mounted | each label is a `term` and its value the `definition` after it |
| C2 | an item's value is empty | that item is left out; with every value empty nothing is drawn |
| C3 | under 40rem, items too wide for the strip | the strip scrolls sideways by itself, its last item can be reached and the page does not scroll |
| C4 | from 40rem | everything stands in view and nothing scrolls |
| C5 | a long label or value | one line that ends in an ellipsis |
| C6 | mounted | no item draws a border, a shadow or a fill |
| C7 | a strip that goes on to the side, cut between two facts | the end that goes on fades, over the last fact in view; both ends fade in the middle, and only the start once the last fact is reached |
| C8 | the strip starts or stops being too long, by its width or by its facts | while it scrolls it is a `group` named by `aria-label`, a tab stop with a focus ring, and the arrow keys scroll it; otherwise it is none of these |
