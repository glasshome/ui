# IconCell: behaviour contract

Each line is one browser test in `tests/contracts/icon-cell.contract.test.tsx`, named by its id. Tests read roles, names and `data-*` markers, never classes.

| id | when | then |
|---|---|---|
| C1 | mounted without `onPress` | no button; the name is text under the picture |
| C2 | `ring` + `onPress` + `pressLabel` | one `button` named by `pressLabel`, at least 44px square; pressing, by pointer or by Enter, runs `onPress` |
| C3 | `busy` | the button reads `aria-busy="true"` and a ring fills once; pressing does nothing; once busy clears, a press runs `onPress` |
| C4 | `paused` | the cell is marked `data-paused`; `note` is said after the name |
| C5 | `onPress` + `pressLabel`, no `ring` | one `button` named by `pressLabel`; pressing runs `onPress` |
| C7 | `picture` | the picture is drawn in the box and the icon is not; without one the icon is |
| C6 | the press clears `ring` and `pressLabel` | the button goes; focus lands on the cell, not the body |
| C8 | `square` | the cell is as high as it is wide at 100 to 180 px, and the name lies whole inside it |
| C9 | a name too long for one line, in a wide or a narrow cell | it goes on to a second line, whole; a short name keeps one line from `sm` up |
