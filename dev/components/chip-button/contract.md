# ChipButton: behaviour contract

Each line is one browser test in `tests/contracts/chip-button.contract.test.tsx`, named by its id. Tests read roles, names and values, never classes.

| id | when | then |
|---|---|---|
| C1 | a ChipButton is pressed | one `button` named by its words, with its own attributes kept; `onClick` runs once |
| C2 | a ChipButton with `pressed` unset, false or true | `aria-pressed` is absent, "false" or "true" |
| C3 | a ChipButton | it is drawn under 40px tall, and a press 3px above or below it lands on it |
