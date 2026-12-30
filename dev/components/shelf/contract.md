# Shelf: behaviour contract

Each line is one browser test in `tests/contracts/shelf.contract.test.tsx`, named by its id. Tests read roles, names and `data-*` markers, never classes.

| id | when | then |
|---|---|---|
| C1 | mounted | a `region` named by its title, which is a heading; `state` stands beside the title |
| C2 | `action` | one `button` named by its label and described by the title; pressing runs `onPress`; `itemKey` stands on it as `data-item-key` |
| C3 | 358, 700 and 1200 px wide | two, four and five whole items, then a part of the next one |
| C4 | `lines={3}` | three items to a column, one, two (from 40rem) and three (from 60rem) whole columns, then a part of the next one |
| C5 | Tab past the last whole item | every item takes focus in turn and is scrolled whole into view |
| C6 | scrolled by a wheel | the page writes nothing to the shelf |
| C7 | `loading`, then loaded, one line or three, a short name or a long one | the shelf keeps its exact height; one line cuts a long name short, its button keeps the whole name |
| C8 | `loading` | the region is `aria-busy` and holds nothing Tab stops at |
| C9 | `HeroItem`s in it | one whole hero and a part of the next on a phone, two from 40rem |
| C10 | items without `by` or `rank`, `CatalogItemSkeleton` told so | the shelf keeps its exact height |
| C11 | `lines={3}` on a phone | the part of the next column reaches its picture |
| C12 | `lines={3}` on a 360 to 393 px phone, a long badge word | the badge stands on the name's line; the maker keeps one line, whole, its mark on it |
| C13 | `lines={3}`, any width, a badge or none | the maker stands under the name |
