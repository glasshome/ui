# AmbientScene: behaviour contract

Each line is one browser test in `tests/contracts/ambient-scene.contract.test.tsx`, named by its id. Tests read animations, computed transforms and box geometry, never classes.

| id | when | then |
|---|---|---|
| AS1 | mounted outside the motion window | three layers (far, mid, near) each carry one infinite animation of `transform` alone, with literal keyframes, paused, and its last frame is its first moved exactly one tile height down the layer's own axis |
| AS2 | the scene window is live (`html[data-ambient="live"]`, opened with the motion window on load and on return to the tab, never by a touch) | every layer's animation runs |
| AS3 | the scene window ends | every layer pauses where it fell, never back at rest, and stays there |
| AS4 | under `prefers-reduced-motion`, `.reduce-motion`, `.reduce-blur` or a still preview (`[data-motion="still"]`) | no layer animates, and each rests where the paused loop holds it |
| AS5 | an open modal covers the page (`[data-page][data-page-covered]`), the window live | every layer pauses |
| AS6 | the loop at its start, middle and end, on a wide, a tall and a small stage | every layer covers all four corners of its stage |
| AS7 | a back and a front plane over one stage, the scene window live, then ended, then under `.reduce-blur` | the back plane draws far and mid, the front plane near; the front shows while the scene window is live, fades out when it ends, and is gone under reduce-blur and reduced motion |
| AS8 | `html[data-motion="live"]` alone, as a touch leaves it | every layer stays paused and the front plane hidden |
