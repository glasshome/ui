# Chip: behaviour contract

Each line is one browser test in `tests/contracts/chip.contract.test.tsx`, named by its id. Tests read roles, names and values, never classes.

| id | when | then |
|---|---|---|
| C1 | the remove press | one `button` named by `removeLabel`; `onRemove` runs once |
| C2 | typed into ChipAdd, then Enter | one `textbox` named by `aria-label`; `onAdd` runs once with the trimmed text, and the field empties when it returns true |
| C3 | typed, `onAdd` returns false | the field keeps the text |
| C4 | typed, then Escape | the field empties, `onAdd` does not run, and focus leaves the field |
| C5 | any | the chip, its remove press and the dashed chip are at least 44px tall |
