# Chip: behaviour contract

Each line is one browser test in `tests/contracts/chip.contract.test.tsx`, named by its id. Tests read roles, names and values, never classes.

| id | when | then |
|---|---|---|
| C1 | the remove press | one `button` named by `removeLabel`; `onRemove` runs once |
| C2 | typed into ChipAdd, then Enter | one `textbox` named by `aria-label`; `onAdd` runs once with the trimmed text, and the field empties when it returns true |
| C3 | typed, `onAdd` returns false | the field keeps the text |
| C4 | typed, then Escape | the field empties, `onAdd` does not run, and focus leaves the field |
| C5 | any | the chip, its remove press and the dashed chip are at least 44px tall, and the remove press is at least 44px wide |
| C6 | `onAdd` returns a promise | the field keeps the text and reads busy until it settles, then empties only on true |
| C7 | `busy` | the remove press and Enter do nothing, and focus stays where it was |
| C8 | `onAdd` returns a promise that rejects | the field keeps the text, as for false, and stops reading busy |
| C9 | Escape while `onAdd`'s promise is on its way | the field keeps the text and the focus |
| C10 | a ChipButton is pressed | one `button` named by its words, with its own attributes kept; `onClick` runs once |
| C11 | a ChipButton with `pressed` unset, false or true | `aria-pressed` is absent, "false" or "true" |
| C12 | a ChipButton | it is drawn under 40px tall, and a press 3px above or below it lands on it |
