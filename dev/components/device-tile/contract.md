# DeviceTile: behaviour contract

Each line is one browser test in `tests/contracts/device-tile.contract.test.tsx`, named by its id. Tests read roles, names and `data-*` markers, never classes.

| id | when | then |
|---|---|---|
| D1 | mounted without `waiting` | no button; the shape is marked by `data-shape` |
| D2 | `waiting` | a `button` named by `allowLabel` and one named by `refuseLabel`; pressing, by pointer or by Enter, runs its handler |
| D3 | `onPress` | the tile is one `button` named by `pressLabel`; pressing, by pointer or by Enter, runs `onPress` |
