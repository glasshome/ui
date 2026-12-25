# LimitMeter: behaviour contract

Each line is one browser test in `tests/contracts/limit-meter.contract.test.tsx`, named by its id. Tests read roles, names and `data-*` markers, never classes.

| id | when | then |
|---|---|---|
| LM1 | mounted | the bar is the use: empty at 0, filled to `used / limit`, full at the limit and past it |
| LM2 | mounted | the handle is a horizontal `slider` named by `label`, with `aria-valuemin` = step, `aria-valuemax` = max, `aria-valuenow` = limit and `aria-valuetext` from `format` |
| LM3 | an arrow key is held, then released | the value moves by `step` at once and `onLimit` is called once, at the key release |
| LM4 | Escape during a key edit | the value returns to what it was and `onLimit` is never called |
| LM5 | the handle is dragged | it follows the pointer and `onLimit` is called once, at release |
| LM6 | Escape during a drag | the value returns, later moves are ignored and the release calls nothing |
| LM7 | used passes the limit | the root carries `data-state="over"`, otherwise `under` |
| LM8 | End or Home, then one more step | the limit stays within `step` to `max` |
| LM9 | the handle moves | it transitions on the morph duration, and under reduced motion not at all |
| LM10 | Tab, or a press, lands on the handle | the ring shows for Tab only |
| LM11 | `busy` is set | the handle carries `aria-busy` and a spinner, and an arrow key or a drag changes nothing and calls nothing |
| LM12 | mounted | the handle takes presses over at least 44 by 44 px, and used and limit stand beside the label |
| LM13 | mounted | the grip is wider than tall and carries an arrow to each side, so it reads as sliding sideways |
| LM14 | a finger swipes up over the track or the handle | the page scrolls, the limit stays and `onLimit` is never called |
| LM15 | a finger taps the track or the handle | nothing changes and `onLimit` is never called |
| LM16 | a finger slides the handle sideways | the limit follows and `onLimit` is called once, at release; started on the track it does nothing |
| LM17 | the browser cancels a drag under way | the old limit is back, `onLimit` is never called and the next drag works |
| LM18 | mounted | the slider's line starts after `limitLabel`, which describes the handle, and ends before `maxLabel` |
| LM19 | nothing used, below, at and over the limit, in both themes | the handle stands clear below the bar and reads at 3:1 on the page |
| LM20 | a pen presses the track, or drags the handle | it edits as a mouse does: the limit goes to the press or follows the drag, and `onLimit` is called once, at release |
| LM21 | `state` is set | its word stands beside the label and the bar takes its tone; over the limit the bar is destructive all the same |
| LM22 | an edit is under way | the bar keeps to the saved limit and takes the new one when the edit ends |
