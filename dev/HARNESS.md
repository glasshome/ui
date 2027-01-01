# The component harness

Each component that has a folder under `dev/components/<slug>/` can be seen, driven and measured by an agent. The gallery's component page (`#/components/<slug>`) shows the same scenarios to a person.

## A component's folder

| File | Holds | Checked by |
|---|---|---|
| `scenarios.tsx` | `defineScenarios({ component, scenarios })`. Each scenario has an `id` (kebab-case), a `title`, `render`, and optionally `within` (`page`, `dialog`, `sheet`, `shadow-root`), `steps` (pointer and key input) and `keyboard` (the same journey by keyboard only). | `tests/harness/scenarios.test.tsx` |
| `contract.md` | One table row per behaviour, with an id such as `T1`. A row that fails today says "Gap:" and names its work item. | `tests/harness/contracts-covered.test.ts`: every id has an `it("T1 ...")` in `tests/contracts/<slug>.contract.test.tsx` |
| `budget.json` | Per scenario: `steps` (per step index: `elementsRestyled`, `largestRecalc` and `layouts`, each `{ max, reason }`), `mainThreadMotion` (property names, absent when none) and `guest` (`workPolls` and the four guest DOM call counts). | Host steps: `bun gov ops ui drive --all --check` (gate `ui-harness`). Guest: `packages/private/widget-realm/tests/dom/ui-scenarios.*.test.ts` (gate `test-widget-realm`) |
| `a11y-gaps.json` (optional) | `[{ scenario, rule, item, theme?, hover? }]`: rules a scenario breaks today at some step, in one theme or both, each naming its work item: an axe rule, or `target-floor` (a press area under 28px), `text-floor` (words under 12px) and `text-cut` (words cut without an ellipsis) from `tests/harness/sizes.ts`. Blocks draw bare buttons and are not measured for size. `hover: true` limits the entry to browsers that report `(hover: hover)`, where a `hover:` style applies. The entry fails once no step breaks it. | `tests/harness/a11y.ts` |

Every scenario is dressed as a home: `HomeLook` writes the stylesheet a home on Midnight Glass gets, dials included, and `--home` or the gallery page's Theme list picks another. So a check measures what a home shows.

Every new scenario needs a budget: a missing scenario or step is an overrun.

## Blocks

A behaviour block under `src/lib/behavior/<name>.ts` is a subject like a component. Its folder is `dev/blocks/<name>/`, with the same three files, and `defineScenarios({ component: "<name>", kind: "block", scenarios })`. Every consumer above reads it the same way, with three differences:

- A block scenario renders plain elements and the block under test, and imports nothing from `src/solid`: the guest lane bundles the block's source, and a component import would make a second layer stack beside the guest's `@glasshome/ui/solid`. `tests/harness/scenarios.test.tsx` checks both this and that the name matches a file in `src/lib/behavior`.
- The browser lane renders it beside `BusyPage` (`dev/blocks/busy-page.tsx`, 1,000 elements), so a restyle of the whole document shows as a recalc of 1,000 or more. Step 0 restyles the fixture once, and its budget says so. The guest lane mounts the scenario without the fixture.
- A block has no gallery page and no export.

`bun gov ops ui list` marks block scenarios with `(block)`.

## Commands, from the dash root

- `bun gov ops ui list` lists components and scenario ids.
- `bun gov ops ui preview <slug> [ids...] [--after-steps] [--against <ref>] [--home <theme>] [--material <preset>]` writes a contact sheet PNG, day and night. `--changed` previews every component the working tree touched.
- `bun gov ops ui drive <slug> <id> [--t50]` drives one scenario and writes a report per step: screenshot, accessibility tree, focus path, `data-*` markers, style and layout counts.
- `bun gov ops ui drive <slug> <id> --against <ref> --check` compares two builds step by step and writes `compare.html`.

## Setting a budget

Times are reported and never gated; only counts gate. A replacement lands at or under the budget it replaces.

The drive holds the document timeline still for the mount and for each step, and takes every finite animation the input starts to a quarter, a half and three quarters of its length with a forced layout at each, then to its end, which the next frame draws together with what the end events change. The hold comes before the trace starts, so a running animation's pending style stays out of the step. The mount is laid out in the task that mounts it, so its counts are the same whether the first frame or an image load comes next. Those animations cost the same counts on any host. The drive draws all four points in one task inside the page, so a timer that ends an exit cannot land between them. An endless animation (a skeleton's pulse, a spinner) has no end to wait for, so the drive holds it at its frame once it has started, and its frames stay out of every step. What still moves with the host: a timer (presence ends an exit by timer, a tooltip opens by one), motion a script draws per frame, and an animation that starts after the drawn ones ended and after the page stopped changing. The timeline runs again before the step settles, so these finish in real time and stay in the step's counts.

A step settles once no finite animation runs and the DOM stops changing. A step that has not settled when the wait runs out fails the check and names what still moved, since its counts would follow how long the host ran it.

With the timeline held, an animation costs the same four draws on the compositor or off it. So each step also reports `mainThreadMotion`, the properties its animations, endless ones included, interpolate other than transform, opacity and filter, and a scenario's `mainThreadMotion` in `budget.json` lists the ones it may. A property outside the list is an overrun.

`--all` drives the scenarios on four browsers at once, since the counts no longer follow the frames a busy host draws; `--jobs <n>` sets another number. A trace belongs to a browser, so each job launches its own.

The gate drives at the host's own speed. A door ends its exit by a timer as long as the exit (presence contract PR3 and PR5), and that timer runs in real time against the held timeline. At the T50 rate the two frames before the first drawn point outlast a 120 ms exit on a busy host, the timer unmounts the layer, and the step loses the whole animation. Unthrottled, the points are drawn well inside the exit. The counts are the same at either rate; `--t50` stays for reading one scenario's frame times and input to paint.

To set new numbers:

1. Run `bun gov ops ui drive --all --json` at least three times.
2. For each step, take the highest of the runs. Add 25% to `elementsRestyled`, since a timer can still race the drawn points on a busy host. Keep `largestRecalc` and `layouts` exact.
3. For `guest`, run `bunx vitest run tests/dom/ui-scenarios` in `packages/private/widget-realm` at least three times and sum each scenario's rows in `tests/dom/.ui-scenarios/report-*.json` (`workPolls`: meter polls). The lane runs the engine on a manual clock and ends the mount and each step when the engine has no entry in flight or posted for two rounds of frames and no motion timeout is armed, so no count of frames decides what a row holds. Runs of one source differ by 1 poll, and a real input or frame timestamp the guest reads now and then moves a step by 4 or 8. Take the highest of the runs and add 16. Go above the row it replaces only with the owner's word, and say so in the row's `reason`. Keep the DOM call counts exact.
4. Each `reason` names the date and why the number moved.

## Visual baselines

`bun run test:visual:update` regenerates them inside the browser image, so fonts and rendering match CI.
