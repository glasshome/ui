# Panel: behaviour contract

Each line is one browser test in `tests/contracts/panel.contract.test.tsx`, named by its id. Tests read roles, names and `data-*` markers, never classes.

| id | when | then |
|---|---|---|
| P1 | the body scrolls | the head stays where it is, and nothing in the document changes |
| P2 | a row, a tile or a cell is drawn on the panel | it has no background, no edge and no shadow |
| P3 | a dialog is opened from the panel | its rows keep the plate they have anywhere else |
| P4 | a band holds two sections | from 42rem of panel they start level side by side; below it they stack, first then second |
| P5 | a row in a list draws nothing | it leaves no line; the first row has none and each next one has one |
| P6 | `clear` | the last content, scrolled to the end, rests above that room |
| P7 | a `SectionRow asks` stands in `AskRows` at the head of a list | it keeps its plate, and the row after it has no line |
| P8 | rows are held on the panel | each held row takes exactly the room its height names |
| P9 | a `narrow` section, a `RowList` or a switch row stands on the panel | it ends where the first section of a pair ends, 30rem at most |
| P10 | two anchors stand in a band | their pictures start level, however long the words beside them |
| P11 | `floor` | the scroll area ends above that room, and the last content still rests above `clear` |
| P12 | the window is under 480 px high | the page scrolls, head and all, and the page that replaces it starts at its top |
| P14 | nothing covers the panel and the device has a home bar | the scroll area runs to the panel's end, and the last content rests as far above the home bar as above a bare edge |
| P15 | an anchor's action leaves no room for its title | the action stands under the title, and both are drawn whole |
| P16 | two titles start level, one with its action beside it and one with it below | the words stand at the same height |
