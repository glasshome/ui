# Dock: behaviour contract

Each line is one browser test in `tests/contracts/dock.contract.test.tsx`, named by its id. Tests read roles, names, ARIA states and boxes, never classes.

| id | when | then |
|---|---|---|
| DK1 | mounted with room for every item | each item is a `button` named by its label, and no "Page" button shows |
| DK2 | mounted with more items than room | "Page" buttons show, the first `aria-current`, and the strip ends on a whole item |
| DK3 | a "Page" button is pressed | that page turns `aria-current` |
| DK4 | `steady` | the bar has no backdrop filter; without it the bar has one |
| DK5 | `steady` | the bar's fill is opaque, so nothing under it shows |
| DK6 | `editing`, with a modal over the page (`[data-page][data-page-covered]`) | the items stop swaying |
| DK7 | not `steady`, over white and over black | icons read at 4.5 on the bar and on its companion, in both themes |
| DK8 | `editing` with `editLook="plain"` | no "Remove" button shows and nothing sways; without it both are there |
| DK9 | `editing` with an `open` item | that item is a `button` named by the whole label, wider than its neighbours, and a press runs `onEdit` |
| DK10 | `companionBeside`, in 60 rem and in less | the companion stands right of the dock in one row; in less it stands above |
