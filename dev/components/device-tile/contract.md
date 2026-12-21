# DeviceTile: behaviour contract

Each line is one browser test in `tests/contracts/device-tile.contract.test.tsx`, named by its id. Tests read roles, names and `data-*` markers, never classes.

| id | when | then |
|---|---|---|
| D1 | mounted without `waiting` | no button; the shape is marked by `data-shape` |
| D2 | `waiting` | a `button` named by `allowLabel` and one named by `refuseLabel`; pressing, by pointer or by Enter, runs its handler |
| D3 | `onPress` | one `button` over the whole tile, named by `pressLabel`; `onPress` and `waiting` never meet, by type; pressing, by pointer or by Enter, runs `onPress` |
| D4 | `waiting` | each press is at least 44px square; the shape carries a `device-tile-pulse`, which a current or plain tile does not |
| D5 | `waiting.busy` | both presses read `aria-busy="true"`, pressing does nothing and focus stays; once busy clears, a press runs its handler |
| D6 | `dashed` + `onPress` | one `button` named by `pressLabel`; the shape is marked `data-dashed` and draws no picture |
