# HeroItem: behaviour contract

Each line is one browser test in `tests/contracts/hero-item.contract.test.tsx`, named by its id. Tests read roles, names and `data-*` markers, never classes.

| id | when | then |
|---|---|---|
| C1 | mounted | one `button`, named by `name`, described by `line`, the only control in it; pressing, by pointer or by Enter, runs `onOpen` |
| C2 | focused by keyboard | the ring is on the hero, drawn inside its box |
| C3 | the picture fails, or there is none | the icon stands in for it |
| C4 | a 60 character name | two lines, whole inside the hero |
| C5 | `CatalogItemSkeleton shape="hero"` | the hero's exact height |
