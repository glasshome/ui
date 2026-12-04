# AmbientScene: behaviour contract

Each line is one browser test in `tests/contracts/ambient-scene.contract.test.tsx`, named by its id. Tests read animations and computed transforms, never classes.

| id | when | then |
|---|---|---|
| AS1 | mounted outside the motion window | every flake carries one infinite animation of `transform` alone, with literal keyframes, paused, and the flakes rest at heights spread over the whole layer |
| AS2 | the motion window is live (`html[data-motion="live"]`) | every flake's animation runs |
| AS3 | the motion window ends | every flake pauses where it fell, never back at the top, and stays there |
| AS4 | under `prefers-reduced-motion`, `.reduce-motion`, `.reduce-blur` or a still preview (`[data-motion="still"]`) | no flake animates, and each rests where the paused loop holds it |
| AS5 | an open modal covers the page (`[data-page][data-covered]`), the window live | every flake pauses |
