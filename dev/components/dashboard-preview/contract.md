# DashboardPreview: behaviour contract

Each line is one browser test in `tests/contracts/dashboard-preview.contract.test.tsx`, named by its id. Tests read roles, names, `data-*` markers and animations, never classes.

| id | when | then |
|---|---|---|
| DP1 | the dock is tapped | `onDockStyle` is called once and no edge moves |
| DP2 | the dock is dragged and released past the left third | `onDockEdge("left")` is called and the style stays |
| DP3 | the focused dock gets ArrowLeft, ArrowRight, ArrowDown, then Enter | the edge goes left, right, bottom and `onDockStyle` is called once |
| DP4 | `chip` is defined | its text sits in one `status` region that stays mounted while the text changes |
| DP5 | no dock handler is given | the dock is `aria-hidden` and takes no focus |
| DP6 | `play.token` changes after mount | each box plays a transform and the marker an opacity, once; mount plays nothing |
| DP7 | `still`, or reduced motion | a token change plays nothing and no part animates |
