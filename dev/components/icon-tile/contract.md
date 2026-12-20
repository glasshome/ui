# IconTile: behaviour contract

Each line is one browser test in `tests/contracts/icon-tile.contract.test.tsx`, named by its id. Tests read roles, names and ARIA states, never classes.

| id | when | then |
|---|---|---|
| I1 | `onPress` | one `button` named by `label`; `aria-pressed` follows `on` when it is given |
| I2 | `mark="play"` | still one `button` named by `label`; pressing it, by pointer or by Enter, runs `onPress` |
