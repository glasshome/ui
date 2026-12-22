# IconCell: behaviour contract

Each line is one browser test in `tests/contracts/icon-cell.contract.test.tsx`, named by its id. Tests read roles, names and `data-*` markers, never classes.

| id | when | then |
|---|---|---|
| C1 | mounted without `onPress` | no button; the name is text under the icon |
| C2 | `ring` + `onPress` + `pressLabel` | one `button` named by `pressLabel`, at least 44px square; pressing, by pointer or by Enter, runs `onPress` |
| C3 | `busy` | the button reads `aria-busy="true"` and the ring fills once; pressing does nothing; once busy clears, a press runs `onPress` |
| C4 | `paused` | the cell is marked `data-paused`; `note` is said after the name |
| C5 | `dashed` + `onPress` + `pressLabel` | one `button` named by `pressLabel`; the cell is marked `data-dashed`; pressing runs `onPress` |
| C6 | the press clears `ring` and `pressLabel` | the button goes; focus lands on the cell, not the body |
