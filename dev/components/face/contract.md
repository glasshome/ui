# Face: behaviour contract

Each line is one browser test in `tests/contracts/face.contract.test.tsx`, named by its id. Tests read roles, names and `data-*` markers, never classes.

| id | when | then |
|---|---|---|
| F1 | no `onPress` | no button; a dashed face is `aria-hidden` |
| F2 | `onPress` | one `button` named by `name`; pressing it, by pointer or by Enter, runs `onPress` |
| F3 | `image` | the picture fills the disc once it loads, and the mark stays over it |
| F4 | `dashed` + `onPress` | one `button` named by `name`; pressing it runs `onPress` |
| F5 | `overlap` in a row | the first face starts the row and each next one starts inside the one before |
