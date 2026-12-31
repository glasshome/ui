# DockedPanel: behaviour contract

Each line is one browser test in `tests/contracts/docked-panel.contract.test.tsx`, named by its id. Tests read roles, names, ARIA states, boxes and drawn pixels, never classes.

| id | when | then |
|---|---|---|
| DP1 | open | it is a `complementary` region with its given name |
| DP2 | open | the page behind it takes a press, and Tab moves between the page and the panel |
| DP3 | on a phone, the handle is pressed | it folds to its header with `aria-expanded` "false", and unfolds with the next press |
| DP4 | `glass`, from 768 px | the page behind shows through it, blurred, once it has arrived |
| DP5 | `glass`, while it arrives | nothing shows through it and nothing is blurred |
| DP6 | `glass`, under 768 px, or without `glass` | nothing shows through it |
| DP7 | `glass`, with reduced motion | it is glass at once |
| DP8 | `glass`, with reduced transparency | nothing shows through it |
| DP9 | `glass`, over white and over black | words and quiet words read at 4.5 in both themes |
