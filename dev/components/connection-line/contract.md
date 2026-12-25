# ConnectionLine: behaviour contract

Each line is one browser test in `tests/contracts/connection-line.contract.test.tsx`, named by its id. Tests read roles, names, `data-*` markers and animations, never classes.

| id | when | then |
|---|---|---|
| CL1 | each of `connected`, `connecting`, `broken` | the line (`data-slot="connection-line"`) carries that `data-state` and is a `button` named by `pressLabel` |
| CL2 | pressed | `onPress` is called once and the line keeps focus |
| CL3 | no `onPress` | no `button`; one `img` named by `pressLabel` carrying the same `data-state` |
| CL4 | `connected` or `connecting` | one running animation moves the glint, keyframing `transform` alone; `connecting` loops it, faster; `connected` runs one pass and then draws nothing |
| CL5 | `broken` | the glint is absent |
| CL6 | under `prefers-reduced-motion` | the glint has no animation |
| CL7 | mounted, pressable or not | `aria-describedby` names a description holding both end labels ("GlassHome, Home Assistant"); no element carries a `title` attribute |
| CL8 | `broken` | the halves transition `scale` and `background-color`, so the pull-back glides; their scale is not `none` |
| CL9 | `connected` or `connecting` | the halves meet square, so the resting line shows no nick in its middle |
