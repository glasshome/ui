# DockedPanel: behaviour contract

Each line is one browser test in `tests/contracts/docked-panel.contract.test.tsx`, named by its id. Tests read roles, names, ARIA states, boxes and drawn pixels, never classes.

| id | when | then |
|---|---|---|
| DP1 | open | it is a `complementary` region with its given name |
| DP2 | open | the page behind it takes a press, and Tab moves between the page and the panel |
| DP3 | on a phone, the handle is pressed | it folds to its header with `aria-expanded` "false", and unfolds with the next press |
| DP4 | `glass`, from 768 px | the page behind shows through it, blurred, once it has arrived |
| DP5 | `glass`, while it arrives | nothing shows through it and nothing is blurred |
| DP6 | `glass`, under 768 px, or without `glass` | nothing shows through it |
| DP7 | `glass`, with reduced motion | it is glass at once |
| DP8 | `glass`, with reduced transparency | nothing shows through it |
| DP9 | `glass`, over white and over black | words and quiet words read at 4.5 in both themes |
| DP10 | `docksFrom="lg"` | it is a sheet over the whole width at 1023 px and stands at the side at 1024; its glass and its handle follow |
| DP11 | `width` and `right` | they move the docked panel and change nothing about the sheet |
| DP12 | `onEscape`, Escape with the focus on the page | it is called once, and no listener on the window hears the key |
| DP13 | `onEscape`, a menu is open inside, or the page prevented the Escape | the menu takes the first Escape and the panel the next; a prevented one calls nothing |
| DP14 | no `onOutside` | a press on the page calls nothing |
| DP15 | `onOutside` | a press and a focus outside each call it once, and a press in a menu opened from the panel does not |
| DP16 | `onSwipeAway`, a swipe down on the sheet | the sheet follows the finger, leaves, and then it is called once |
| DP17 | `onSwipeAway`, let go near its place, or the owner keeps it open | the sheet comes back to its place |
| DP18 | `onSwipeAway`, the body has scrolled, or the panel is docked | the swipe moves nothing but the list |
| DP19 | `onSwipeAway`, let go exactly in its place and taken again at once | the sheet stays with the finger |
