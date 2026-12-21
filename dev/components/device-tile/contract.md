# DeviceTile: behaviour contract

Each line is one browser test in `tests/contracts/device-tile.contract.test.tsx`, named by its id. Tests read roles, names and `data-*` markers, never classes.

| id | when | then |
|---|---|---|
| D1 | mounted without `waiting` | no button; the shape is marked by `data-shape` |
| D2 | `waiting` | a `button` named by `allowLabel` and one named by `refuseLabel`; pressing, by pointer or by Enter, runs its handler |
| D3 | `onPress` | one `button` over the whole tile, named by `pressLabel`; `onPress` and `waiting` never meet, by type; pressing, by pointer or by Enter, runs `onPress` |
