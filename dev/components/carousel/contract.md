# Carousel: behaviour contract

Each line is one browser test in `tests/contracts/carousel.contract.test.tsx`, named by its id. Tests read roles, names, ARIA states, visibility and `data-*` markers, never classes. The carousel measures nothing: slides share one cell and move by their own CSS, so a widget in a Worker realm draws it as the page does (the realm's ui scenario lane runs `dots` on both).

| id | when | then |
|---|---|---|
| C1 | mounted | one `tablist` holds a `tab` per slide, the first `aria-selected="true"` and the only one in the tab order; only the first slide is visible |
| C2 | a dot is pressed, or `value` names a slide | its slide is the one visible and its tab is selected; `onChange` reports a press; a `value` set before the slides register, or past those registered so far, applies once enough do, wrapped when the carousel loops |
| C3 | ArrowRight or ArrowLeft in the carousel | the next or previous slide shows; without `loop` the ends hold, with `loop` the last steps forward to the first and arrives from the side it moved toward (`data-dir="next"`); a `value` moved from the last slide to the first in a loop goes forward too |
| C4 | a drag along the axis past its threshold, then release, by mouse or finger (`carousel-finger.contract.test.tsx`) | the neighbour on that side shows, and the click the release ends in reaches nothing; a shorter drag, or a finger drawn across the axis, leaves the slide in place |
| C5 | `autoplay` is set | the next slide shows every interval, wrapping at the end; a focused dot does not hold it, a pointer over the carousel or pressed on it does |
| C6 | the dots are laid over the slides (positioned, no z-index), as `Widget.Slides` does | a press at a dot's centre reaches the dot: the slides' stacking stays inside the track |
| C7 | a mouse drag released outside the carousel, flicked out in one move, whose pointer capture another part takes, or whose release a slide's content stops | the drag ends; the next plain click reaches its slide and changes nothing, and the next swipe works |
| C8 | a drag too short to step, or one at the end of a carousel without `loop`, after a move; an animation inside the arriving slide | the shown slide runs no animation: nothing replays its arrival; a nested animation leaves the move running |
| C9 | a mouse drag across a picture in a slide | the carousel swipes; the browser starts no drag of its own |
