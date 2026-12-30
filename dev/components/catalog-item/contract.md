# CatalogItem: behaviour contract

Each line is one browser test in `tests/contracts/catalog-item.contract.test.tsx`, named by its id. Tests read roles, names and `data-*` markers, never classes.

| id | when | then |
|---|---|---|
| C1 | mounted with `by` and `badge` | one `button`, named by `name` alone; `badge` and `by` are its description; pressing, by pointer or by Enter, runs `onOpen` |
| C2 | either shape, everything given | the button is the only control |
| C3 | focused by keyboard | the ring is on the picture, drawn inside its box, and nowhere else |
| C4 | `shape="rank"` | number, picture and name stand in a row, in that order, on one centre line |
| C5 | no `by` or no `badge` | the item ends with its name, and the name takes the whole width |
| C6 | a 60 character name, at 100 to 292 px, either shape | two lines, whole inside the item |
| C7 | the picture fails, or there is none | the icon stands in on the same box; a picture that then loads takes it back |
| C8 | `itemKey` | the button carries it as `data-item-key` |
| C9 | `CatalogItemSkeleton`, either shape | as high as an item with a one line name and a `by`; no control, hidden from assistive tech |
| C10 | a tall or a wide picture | the box keeps its shape and the picture lies whole inside it |
| C11 | `CatalogItemSkeleton` with `by={false}` or `rank={false}` | as high as such an item, its picture at the same place |
| C12 | a maker too long for the item, either shape | one line that ends in an ellipsis, the mark whole beside it |
| C13 | a badge beside a name whose longest word does not fit next to it | the badge stands under the name, and no word is broken; one that fits stays beside it |
| C14 | `fill`, a picture of another shape | the picture covers the box edge to edge, is cut at its corners, and stays inside it while the item is hovered |
