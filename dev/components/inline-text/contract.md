# InlineText: behaviour contract

Each line is one browser test in `tests/contracts/inline-text.contract.test.tsx`, named by its id. Tests read roles, names and values, never classes.

| id | when | then |
|---|---|---|
| N1 | typed, then Enter or blur | one `textbox` named by `aria-label`; `onCommit` runs once with the trimmed text, and focus leaves the field |
| N2 | typed, then Escape | the field shows `value` again, `onCommit` does not run, and focus leaves the field |
| N3 | emptied, then blur | the field shows `value` again and `onCommit` does not run |
| N4 | any | the field is at least 44px tall |
| N5 | a text longer than the field, not being edited | it fades out over its last 24px; while edited nothing fades |
