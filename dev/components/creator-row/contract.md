# CreatorRow: behaviour contract

Each line is one browser test in `tests/contracts/creator-row.contract.test.tsx`, named by its id. Tests read roles, names and `data-*` markers, never classes.

| id | when | then |
|---|---|---|
| C1 | mounted | the name, the mark and the facts read in that order; an action runs its own press |
| C2 | a 60 character name | one line that ends in an ellipsis, the mark whole beside it; the facts keep one line |
| C3 | 360 px, two actions with German or French words | the actions stand under the name, whole and inside the row, 44 px high where they are |
| C4 | a wide row | the actions stand beside the name and the name gives way to them |
| C5 | no actions | the row is as high as the picture, with nothing kept for them |
| C6 | no `avatar` | the name's first letter stands, unspoken |
| C7 | `avatar` and `actions` hold parts that all turn out empty | the row is as high as the picture and the first letter stands, as if both were left out |
