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
