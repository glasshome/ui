# HeroItem: behaviour contract

Each line is one browser test in `tests/contracts/hero-item.contract.test.tsx`, named by its id. Tests read roles, names and `data-*` markers, never classes.

| id | when | then |
|---|---|---|
| C1 | mounted | one `button`, named by `name`, described by `line`, the only control in it; pressing, by pointer or by Enter, runs `onOpen` |
| C2 | focused by keyboard | the ring is on the hero, drawn inside its box |
| C3 | the picture fails, or there is none | the ground stands bare; the icon beside the name is the only one |
| C4 | a 60 character name | two lines, whole inside the hero |
| C5 | `CatalogItemSkeleton shape="hero"` | the hero's exact height |
| C6 | a white wallpaper, a name of one line or two, both themes | name, line and maker read at 4.5:1 or better |
| C7 | focused by keyboard | a dark line lies inside the white ring |
| C8 | a small hero, short words or long | the picture ends above the words and nothing darkens it |
| C9 | no `wallpaper`, no `picture` | the hero stands on its hue |
