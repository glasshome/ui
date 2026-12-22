# JarMeter: behaviour contract

Each line is one browser test in `tests/contracts/jar-meter.contract.test.tsx`, named by its id. Tests read roles, names and `data-*` markers, never classes.

| id | when | then |
|---|---|---|
| JM1 | mounted | the fill is `used / max` of the jar's inner height |
| JM2 | mounted | the dashed line is a vertical `slider` named by `label`, with `aria-valuemin` = step, `aria-valuemax` = max, `aria-valuenow` = limit and `aria-valuetext` from `format` |
| JM3 | an arrow key is held, then released | the value moves by `step` at once and `onLimit` is called once, at the key release |
| JM4 | Escape during a key edit | the value returns to what it was and `onLimit` is never called |
| JM5 | the grip is dragged | the line follows the pointer and `onLimit` is called once, at release |
| JM6 | Escape during a drag | the value returns, later moves are ignored and the release calls nothing |
| JM7 | used passes the limit | the root carries `data-state="over"`, otherwise `under` |
| JM8 | End or Home, then one more step | the limit stays within `step` to `max` |
| JM9 | fill and line move | they transition on the morph duration, and under reduced motion not at all |
| JM13 | `busy` is set | the line carries `aria-busy`, shows a spinner in its grip, and an arrow key or a drag changes nothing and calls nothing |
