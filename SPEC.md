# @glasshome/ui — design system contract

Shared by **hub** (Astro + Solid islands) and **dash** (Solid). Read this before
building or styling any UI in either app. `bun run dev:gallery` (in this
package) serves a live gallery of every primitive, hot-reloading against src;
treat it as the executable form of this document.

## The one material

Glass is a single CSS formula: the `.glass` class in `src/styles/globals.css`,
driven by `--glass-*` custom-property knobs. There are no other glass
implementations. Never hand-roll `backdrop-blur` + translucent `bg-*` panels.

```
.glass         neutral pane: card fill, border edge, lit rim, no tint
.glass-tint    + tinted look driven by --glass-tone (badge/alert/button/chip)
.glass-sink    rim flipped concave: the surface reads dug-out (fields)
.glass-halo    the outer glow as its own layer over a sibling surface's box, so it
               lies over neighbouring surfaces; that surface sets --glass-halo: 1
```

Knobs (typed `@property`, `inherits: false` — a knob set on a parent never
leaks into a nested glass element; set knobs on the element itself):

| Knob | Type | Default | Meaning |
|---|---|---|---|
| `--glass-tone` | color | `transparent` | tint color; every tone term is inert when transparent |
| `--glass-base` | color | `var(--card)` | ground fill; carry alpha for translucency (`color-mix(in srgb, var(--card) 60%, transparent)`) |
| `--glass-edge` | color | border 60% | border color (`.glass-tint` derives it from the tone) |
| `--glass-wash` | % | 28% | tone gradient strength (second stop = wash-2) |
| `--glass-tone-2` | color | `var(--glass-tone)` | second tint stop; ordinary property re-declared per `.glass` (no leak), not `@property` |
| `--glass-wash-2` | % | wash/3 | second stop strength; raise to `var(--glass-wash)` for an equal-strength two-tone wash |
| `--glass-wash-angle` | angle | 135deg | tone wash direction; 90deg for horizontal fills (sliders) |

Two-tone surfaces add `.glass-edge-gradient`: border-color cannot gradient, so
the class swaps the border for a masked 1px ring running tone-1→tone-2 at the
`.glass-tint` edge alpha (element must be positioned).
| `--glass-light` | number | 0.05 | top-left white sheen (`.glass-tint` raises to 0.16) |
| `--glass-sheen` | `<x> <y>` | 120% 120% | sheen ellipse size; pin lengths on edge-anchored panels, where a percentage stretches into a blob over a flat field (side sheets use `600px 300px`) |
| `--glass-shade` | number | 0 | bottom-right dark shade (light-theme depth) |
| `--glass-glow` | % | 16% | inner tone glow |
| `--glass-drop` | % | 20% | tone drop shadow |
| `--glass-lift` | number | 0 | elevation shadow (cards 0.45, overlays 0.6) |
| `--glass-rim` | number | 1 | bevel strength 0..1 (cards 0.3, overlays 1) |
| `--glass-text` | % | 65% | tinted text mix, used by `.glass-tint` only |

`.glass` also publishes `--surface-tone`, an ordinary **inheriting** property
mirroring that surface's `--glass-tone`. Descendants that need the accent (an
icon, a label) read `--surface-tone`; reading `--glass-tone` from a child
silently yields `transparent` and paints nothing, because the knobs do not
inherit by design. A nested `.glass` re-declares `--surface-tone` from its own
knob, so the no-leak guarantee still holds.

The `.glass` formula is deliberately **unlayered**, so it owns
border/background/box-shadow on the element: `bg-*`, `border-*`, and `shadow-*`
utilities on a glass element are no-ops. Tune via knobs instead.

`backdrop-blur` is not part of the formula. Cards add `CARD_BLUR` and overlays
`OVERLAY_BLUR` (both read `--material-blur`, with an optional `--glass-blur` override); toasts and other
transform-animated surfaces must not blur (Chromium renders black
mid-animation), and a surface that skips the blur takes an opaque fill
(`CARD_SURFACE_OPAQUE`, `OVERLAY_SURFACE_OPAQUE`) — a translucent fill with
nothing blurred behind it is just see-through.

Only surfaces blur. Controls (buttons, toggles, tracks, alerts, badges) never
blur, and a surface (`.surface`, `.glasshome-widget`) never blurs inside
another surface, except a material preview marked `data-material-preview`. A
control on no surface takes the opaque `--card` fill.

Mixing rules: tone washes mix in **srgb** (oklch drags a tone mixed toward
transparent down to mud); tinted text mixes in **oklab** (no hue channel, so a
tone desaturates without swinging yellow — `glassToneText()`).

### The material tier

Six inheriting variables, the homeowner's dials, declared once in `theme.css` and
multiplied into every surface's knobs by the formula. A knob is a surface's
identity; the tier scales all of them at once, chrome and widgets alike.

| Variable | Type | Glass | Multiplies |
| --- | --- | --- | --- |
| `--material-blur` | length | 24px | the backdrop radius (`--glass-blur` overrides it when set) |
| `--material-clarity` | % | 60% | the card fill's share of `--card` (the rest is wallpaper) |
| `--_material-depth` | number | 1 | the default for edge, sheen and shadow below; read by nothing else |
| `--material-tint` | number | 1 | `--glass-wash`, `--glass-wash-2` |
| `--material-glow` | length | 0px | an outer bloom in `--_material-hue` (Neon 3px) |
| `--_material-ink-level` | number | 0 | above 0, the Ink body: every surface hand-inked |

Four more are preset terms, inert at their defaults and never a homeowner dial.
Glow scales with `--glass-lift` (`--_material-reach`), so a chip takes about a
third of what a card takes. `--_material-hue` is the surface's own hue,
opaque: its tone when it has one, the accent otherwise.

| Variable | Type | Default | Turns on |
| --- | --- | --- | --- |
| `--_material-edge-width` | length | 1px | the edge weight (Neon 1px) |
| `--_material-edge-ink` | number | 0 | the edge's mix toward `--_material-ink` (Paper 0.3) |
| `--_material-ink-lift` | number | 0 | the Ink line's mix toward `--foreground` (Chalk 1) |
| `--_material-edge-accent` | number | 0 | the edge's mix toward `--_material-hue` (Neon 0.35) |

`--_material-ink` is fixed per mode in theme.css: dark ink in light mode, a mid
grey in dark mode.

**Ink** is the second formula body, selected by a style query while
`--_material-ink-level` is above 0. The surface paints nothing itself and takes
uneven radii scaled from `--radius`; `::before` lays the fill with its own radii
and a nudge, so it strays over and under the line, and `::after` draws the line
(opacity = the level) with two faint offset passes.

**The focus ring** is `ring-[3px] ring-ring` (`ring-destructive` on a red or invalid
control), always the full token: a fainter one falls under 3:1. The formula draws it: a rule
outside the layers beats the ring utility's `box-shadow`, so every such rule that
gives something focusable a shadow lists `var(--tw-ring-shadow, 0 0 #0000)`
first. In Ink the ring goes round the stray fill, up to 9px past the surface.

An item (`glass-item`, in `SECTION_ROW_SURFACE`) draws the same line on its own
border and inset shadow, with no pseudos: a grid holds dozens of items, and each
pseudo is one more element to restyle. A mask keeps the grain on the edge, clear
of the words. A small copy of an item (`<DashboardPreview>`) sets
`--_ink-corner` to its own corner size.

**Terms.** Beyond the dials, a material carries creator terms
(`MaterialTerms` in `tokens/material.ts`, ranges in `MATERIAL_RANGES`), each
optional, each defaulting to today's glass: vibrancy, edge, sheen, shadow,
inset, light from, rim position, dark scale, glow position, inner glow (and its
hue), grain, wash style and angle, face, relief, accent, fill. `resolveMaterial`
turns enums into numbers the formula multiplies by and applies the dark scale per
mode; light from is a rotation of today's offsets, exact at 315°.

**Raised face** is the third body, a style query on `--_material-face-raised`:
controls turn neumorphic (pressed wells, raised knobs and keys, the lit part in
the accent and glowing). A flat face keeps the calm controls: the accent on what
is on, a white knob, a neutral off knob.

**What widgets read.** `--material-*` is the material, readable: the parts
below plus `--material-blur`, `-clarity`, `-tint`, `-glow`. `--_material-*` is
how it is drawn and private (the `--_` prefix says so); `--glass-*` are knobs to
set on a `.glass` element, never to read. The nine retired names (`--material-depth`, `-hue`, `-reach`, `-ink*`, `-edge-*`) are private `--_material-*` in ui 2, which reads only those; `:root` keeps the retired names beside them for SDK 1 widgets.

| Variable | What it is |
| --- | --- |
| `--material-accent` | the material's accent, the theme's `--primary` unless set |
| `--material-face` / `--material-well` | raised and pressed face backgrounds |
| `--material-raised` / `--material-pressed` | the matching shadows, scaled by relief and turned by light from |
| `--material-control-track` / `-fill` / `-knob` | the control palette for the material's face |
| `--surface-tone` / `--surface-wash` | the surface's own tone and wash, readable by children |

A preset is a point in that space (`tokens/material.ts`: Glass, Frosted, Paper,
Neon, Chalk); a theme stores the preset and any term it moved, never the
resolved values. A look these cannot express adds another inert-by-default term
here (a ui minor), then, if that is not enough, a body selected by a style query
on a material variable, as Ink and raised are.
The class name never changes.

## Surfaces (the only sanctioned recipes)

| Recipe | File | Wear it for |
|---|---|---|
| `CARD_SURFACE` / `CARD_SURFACE_OPAQUE` | lib/card-classes.ts | panels; via `<Card>` |
| `CARD_SURFACE_BASE` + `CARD_BLUR` | lib/card-classes.ts | perf-blur gating (dash SectionCard) |
| `SECTION_SURFACE` | lib/card-classes.ts | a section that sits straight on the wallpaper (`<SectionCard steady>`, `<GroupCard>`, `<ListRow alone>`): the card recipe filled enough that its tint reads the same over any part of the picture, with no blur |
| `SECTION_ROW_SURFACE` | lib/card-classes.ts | an item inside a section (`<SectionRow>`, `<ListRow>`, `<IconCell>`, `<IconTile>`): the card material at its own clarity with a 0.3 rim, `SECTION_INNER_RADIUS` and `SECTION_PADDING`, no blur of its own |
| `PAGE_TITLE` | lib/page-classes.ts | the name of a page that sits straight on the wallpaper: bold, 28 px on a phone and 32 px from `sm`, the largest words on the screen; one per pane, inside a `@container/title` that takes the room the head leaves, where it steps down to 28 and 24 px so no word breaks |
| `PAGE_HEAD_VEIL` | lib/page-classes.ts | under those titles: the theme's `--background` at 62%, eased away below the head, so a title clears 4.5:1 over a white or a black picture |
| `OVERLAY_SURFACE` | lib/overlay-classes.ts | anything floating: menus, dialogs, sheets, tooltips |
| `OVERLAY_SURFACE_BASE` + `OVERLAY_BLUR` | lib/overlay-classes.ts | perf-blur gating, same split as the card recipe |
| `OVERLAY_SURFACE_OPAQUE` | lib/overlay-classes.ts | drag-animated overlays that cannot blur (BottomSheet) |
| `OVERLAY_SURFACE_GLASS` / `OVERLAY_SURFACE_GLASS_MD` / `_LG` | lib/overlay-classes.ts | a panel the page keeps showing through: the dock, and `<DockedPanel glass>` while docked. The theme picks its color and solves its fill and quiet text (`overlayGlass` in `tokens/`; the popover, or the card or page where a look turns the popover round), so words clear 4.5:1 over a white or a black picture; opaque without blur or with reduced transparency |
| `SCRIM_CLASS` | lib/overlay-classes.ts | modal backdrop (BottomSheet keeps its unblurred scrim for mobile perf) |
| `INPUT_SURFACE` / `INPUT_CLASS` | lib/input-classes.ts | text fields + pickers (concave), found by a 3:1 edge |
| `FIELD_CHROME` | lib/input-classes.ts | wells and rails that something fills (slider rail, progress, chart wells) |
| `CONTROL_OFF` / `CONTROL_ON` | lib/input-classes.ts | a switch, checkbox or radio at rest and on: the same well with a field's 3:1 edge, then the material's accent |
| `TRACK_SURFACE` | lib/card-classes.ts | segmented tracks (tabs, toggle groups) |
| `buttonVariants` / `OUTLINE_SURFACE` | lib/button-variants.ts | buttons and toggles: clear glass, a see-through card fill over a blur scaled from the material tier; opaque under reduce-blur |

**Fields are not symmetric across the themes.** The recess is `.glass-sink`'s
rim, which is theme independent; the fill under it is not. On the dark ground a
field sits a touch ABOVE its card (card 0.17, `--input` 0.19) and reads as
dug-out. Applying the same idea downward in the light theme puts a 0.9 fill
under a 0.995 card — a nine-point drop, which is the cue this library (and every
browser) spends on `disabled`, so a form of nine fields reads switched off. So
`INPUT_SURFACE` takes its knobs from a theme-owned pair, `--field` /
`--field-edge`: light fields sit AT the card, dark fields keep `--input`, and
the edge stands 3:1 or more against the card in every theme and material
(`tests/harness/control-edges.test.tsx`). Controls that must read as an *empty
well* rather than a fillable field stay on `--input` in both themes: one that is
off wears the same edge (`CONTROL_OFF`), a rail that a fill or a knob rides
keeps the quiet one (`FIELD_CHROME`).

**A chosen thing is neutral.** The theme's color says "press this" or "this is
on". What is chosen among others says "you are here", in the text's own color:

| Where | Chosen |
|---|---|
| `ToggleGroup`, `Tabs`, `Toggle` | a plate with a thin edge (`--selection-plate`, `--selection-edge`, 3:1 against the track) |
| a dock item, `<ChipButton pressed>`, `<Button variant="selected">` | filled with the text color, the page color on it |
| a picture or card (`PreviewTile`, `OptionCard`, a swatch) | a ring in the text color |
| `<ToggleGroup tone>`, a menu's or picker's highlight | the tone; the highlight follows the pointer and names no choice |

Semantic roles (`--success`, `--warning`, `--destructive`, `--ring`) are one
value each, worn as fill and as text, so each theme tunes its own: the light
values are darker than their dark-theme counterparts, not the same color. Every
role clears 4.5:1 against `--background`/`--card`/`--popover`/`--muted` (3:1 for
`--ring`, a focus indicator), enforced by `tests/tokens/contrast.test.ts`.

## One door per concept

| Need | Use | Never |
|---|---|---|
| a panel | `<Card>` | `border bg-card/NN backdrop-blur` |
| a floating panel | `<Overlay>` / the overlay-wearing primitive | raw `bg-popover shadow` |
| a one-word hint on hover or focus; a richer preview card on hover; one hint that trails the pointer over many targets | `<Tooltip>`; `<HoverCard>`; `<FollowTooltip at>` | a `title` attribute, a popover opened on `mouseenter`, a positioned div following `mousemove` |
| a modal | `<ResponsiveDialog>` (desktop dialog + mobile bottom sheet), `<Dialog>` for desktop-only; `anchor={el}` on the content opens the desktop panel beside the element that opened it | a popover restyled or repositioned as a modal |
| the top of a modal: what it is about and what it asks | `<ResponsiveDialogHead icon tone title line>` (or `DialogHead`, `AlertDialogHead`; `avatar` for a dialog about a person): media, a few-word title, one line, no free children | `*Header` with a title, a paragraph and a hand-rolled media row; a title and a paragraph with no media |
| a yes/no on one object | `<ConfirmDialog icon title line actionLabel onConfirm>`; `children` shows the thing | a hand-written `AlertDialogContent` with a header and a paragraph |
| a word a homeowner may not know (an account kind, a feature name) | `<Term term={…}>`: tap opens an icon, one line and a docs link in place; the app keeps one glossary of definitions | a helper paragraph or a hover-only tooltip explaining it |
| a tab row in a modal header | `<Tabs layout="split">` around the parts, `<ResponsiveDialogHead wrap action={<TabsList class="w-auto">…}>` | `class="contents"` on `Tabs` and `flex-wrap` by hand |
| a form inside a modal | `<Body as="form" id="…">` + a footer button with `form="…"` | a `display: contents` form wrapper inside the Body |
| a glyph | `<Icon icon="lucide:plus" width={16}>` (inline svg from the host's `provideIcons` source) | `<iconify-icon>`, `@iconify-icon/solid` |
| a status chip | `<Badge tone="var(--success)">` | `rounded-lg bg-green-500/10` |
| a count that has to catch the eye (devices waiting, on a group card) | `<Badge tone="var(--material-accent)" fill>` | a tinted `Badge` that fades into the card, a solid pill drawn by hand |
| a few faces in a stack (the people of a home on a card) | `<Face overlap decorative>` per face, in a flex row | a ring and a negative margin set on each face by hand |
| a callout | `<Alert tone="warning">` | `border-amber-500/30 bg-amber-500/10` |
| a button while the work its press started runs | `<Button busy={saving()}>`: keeps focus, so the popover or dialog around it stays open | `disabled={saving()}`, which drops focus to the page |
| a button that is the choice already in effect (a worn theme's "In use") | `<Button current={worn()}>`: sets `aria-current`, keeps focus, ignores the press, dims without a progress cursor | `busy={worn()}`, which claims work is running, or `disabled={worn()}` |
| a switch, select or text field while the work its change started runs | `<Switch busy={saving()}>` / `<Select busy={saving()}>` / `<Input busy={saving()}>`: keeps focus, ignores the press or edit | `disabled={saving()}` |
| text edited where it stands (a person's name, a home's name) | `<InlineText value onCommit aria-label>`: a 44px field in the text's own type; Enter or blur keeps it, Escape or an emptied field puts it back | an `<input>` styled by hand, an Edit button opening a dialog for one word |
| a short list of values, each removable, and one more typed in (a home's addresses) | `<Chip icon onRemove removeLabel busy>` for each, `<ChipAdd label aria-label onAdd busy>` last: a dashed chip that is the field, Enter adds and empties it when `onAdd` returns or resolves true, a rejection keeps the text as false does, Escape empties it unless an add is on its way; `busy` while a write is in flight | a `Badge` with an x placed by hand, an Add button that opens a dialog for one line |
| a switch's name | `<Switch aria-label="…">`, or `aria-labelledby` naming its visible label: tsc refuses a Switch with neither | an unnamed `<Switch>` |
| a menu row while the work its press started runs | `<DropdownMenuRadioItem busy={saving()}>` (any menu row): keeps focus, ignores the press, keeps the menu open | `disabled={saving()}` |
| a labelled group inside a card | `<SectionGroup icon label count action>` | a hand-rolled `SectionIcon` + heading header row |
| a titled group of form rows | `<FieldSet>` + `<FieldLegend>` (+ `<FieldDescription>`) | a tracked uppercase eyebrow |
| rows that belong to the row above them | `<FieldSubGroup>` | a bare `<Separator>` and a left pad |
| picking one of a few described choices | `<OptionCardGroup>` + `<OptionCard>` | a hand-rolled `role="radio"` card list |
| picking one of a few results you can see (pictures, shapes, previews) | `<PreviewTileGroup>` + `<PreviewTile>`; `scroll` makes a phone row that is a grid from `sm`, `dashed` is the empty choice, `shape="picture"` is a landscape picture with its name under it (themes), `<PreviewTileAction>` the way to more (a glyph on a dashed face, or children as a picture on a solid one) | a grid of `aria-pressed` buttons by hand, a "More" tile that is a radio |
| where a catalog item comes from (official, community, built in) | `<SourceMarks official builtIn>`, in a tile through `<PreviewTile marks>` | a `badge-check` icon or a "Built in" byline by hand |
| the icon a dock item will wear, or an empty place in the dock | `<IconPicker variant="slot">`, `<SlotButton dashed label>`: the dock's own slot shape (`DOCK_SLOT_SHAPE`) | a round or square button sized by hand beside an input |
| picking one of a short row of places or kinds, a glyph over a name, tap again to clear | `<GlyphTileGroup>` + `<GlyphTile badge name>`: a row on a phone, wrapping from `sm`; `name` is the full accessible name behind a short word, `dimmed` + `describedBy` grey several groups under one line elsewhere. `fill` makes one sunk track whose options share the width, each option painting its own pick, so a track costs no observer. `<AreaPicker>` stays the searchable popover for a long list | a `ToggleGroup` of chips with an icon inside each segment |
| the people and devices of a home, each opening its own detail | `<Face name mark onPress>` per person (`mark="crown"` for who runs the home, `"waiting"` for one not joined yet, `"own-look"` for one who picked a look of their own, each also said in words), `<AddItem shape="face">` last to add; a `ListRow` per device with its icon, name and arrow, and an `<AddItem shape="row">` last; a device waiting to be let in is a `SectionRow asks` in `AskRows` with its name over Refuse and Let in | a waiting device told apart by a badge alone |
| turning people and screens on or off, some always on (who sees it) | `<FaceToggleGroup lockedIds>` + `<FaceToggle kind>`: an avatar over a name, a locked face reads on and says it always sees it | a `Switch` per person in a list |
| one colour out of a few | `<SwatchPicker>` (+ a picker as its child) | round buttons by hand |
| an editor that leaves the page live behind it | `<DockedPanel>` + its Header, Body, Footer; `glass` when the page's look is what is edited; `docksFrom`, `width` and `right` place it, `onEscape`, `onOutside` and, on its sheet, `onSwipeAway` close it | a modal with its scrim hidden |
| tabs above a stack of toggle groups | `<TabsTrigger icon>` | an `<Icon>` placed inside the trigger by hand |
| a tab row on its own, a glyph beside each word | `<TabsTrigger icon inline>` | an `<Icon>` placed inside the trigger by hand |
| picking one area, or several | `<AreaPicker>` (`multiple` with `value: string[]` + `onChange` for several) | a hand-rolled checkbox list of areas |
| a field-shaped picker's trigger | `<PickerTrigger>` (chevron, clear button, expanded state) | a `PICKER_TRIGGER` button with its own chevron |
| a table that can grow past a screenful | `createTableWindow(rows, { resetOn })` + `<TableLoadMore>` at its end | every row rendered at once; an `IntersectionObserver` by hand |
| position inside a multi-step flow | `<StepIndicator count index>` | a hand-rolled row of dots |
| tinted text alone | `glassToneText(tone)` | ad-hoc color-mix |
| a metallic tier chip | `<TierBadge>` | gradients by hand |
| a grid of things, each with its name under its icon, a ring when one waits to be updated, paused and marked when a rule holds it | `<IconCell icon name ring pressLabel onPress mark paused busy>`; `picture` takes the icon's place in a fixed 5:4 box and is never cropped; `square` for a grid of square pictures; an `<AddItem shape="cell">`, last, is the way to more | a button, a ring and a caption laid out by hand |
| one widget in a list, or a ranked row of them | `<CatalogItem name icon hue picture by badge onOpen itemKey>`; `shape="rank"` with `rank` is a row with a small picture. The whole item is one button named by `name`, the hue is mixed into the fill, the icon stands in for a picture that fails. `fill` lets a picture cover its box: a wallpaper, a whole dashboard. `by` keeps one line: plain words are cut short, a mark beside them stays whole. `<CatalogItemSkeleton shape>` while it loads, `by={false}` and `rank={false}` where the items have no maker or number | a card around a picture, a second button inside the item |
| a titled row of them that scrolls sideways | `<Shelf title state action lines loading skeleton>`: two, four or five whole items and a part of the next, by its own width; `lines={3}` stacks ranked rows, one, two or three columns of them; `HeroItem`s in it stand one or two. `--shelf-bleed` is the page's side padding, so the row runs to the page's edge. A long name keeps one line here | a `Carousel`, a scroll listener, a fade at the edge |
| the grid behind See all | `CATALOG_COLUMNS` from the package root, inside a `@container` | column counts by window width |
| a featured widget, large | `<HeroItem line wallpaper>` with `CatalogItem`'s other props, in a `Shelf`; without a picture the wallpaper stands bare and the icon beside the name is the only one | a banner by hand |
| a widget's sizes on its own page | `<WidgetStage aria-label sizes wallpaper mode onModeChange modeLabel dotsLabel>`: each size's picture on the home's wallpaper, in the gap its cells leave, all at the one scale of `stageScale`. 25rem high by itself; a class sets another height. It fills its box, so the page rounds it. A pressed day and night button changes nothing by itself: the caller swaps the pictures and the wallpaper. `aria-label` names the stage, and `onModeChange` comes with `modeLabel`. A picture that fails to load is the caller's: the stage shows whatever `picture` draws. The size shown is kept while `sizes` change, so a page keys the stage by its widget | a picture scaled by hand, a second carousel |
| a theme, a material or a dashboard on its own page | `<PreviewStage aria-label wallpaper mode onModeChange modeLabel controls>`: one large preview in the middle of a wallpaper, sized by the caller in `cqw` and `cqh`, the room it has. A preview taller than that scrolls inside the stage. `controls` is one choice at its foot, such as the screens a dashboard is made for. The day and night button is `WidgetStage`'s | a preview in a card, a second day and night button |
| who made something | `<CreatorRow name avatar mark facts actions>`: a long name ends in an ellipsis with its mark whole, the actions stand beside it from 40rem and under it below that | an avatar and two lines laid out by hand |
| a few facts side by side | `<InfoStrip aria-label items>`: a small label over a short value, set apart by space; an empty value leaves its item out, and it scrolls sideways under 40rem, fading the end that goes on; `aria-label` names it as a keyboard stop while it does. `--shelf-bleed` works as on a `Shelf` | hairlines between the facts, a box per fact, a stack of `FactRow` |
| a storage or count against a cap, with a limit the person drags | `<LimitMeter label icon used limit limitLabel max maxLabel state step format onLimit busy>`: the bar is the use and is full at the limit; the limit is a slider on a line under it, named by `limitLabel`, with `maxLabel` at its end; `state` is a word and a tone, such as Almost full, for the badge and the bar; commits once at release or key release, `busy` while the write runs. A finger edits only by sliding the handle sideways, so a swipe over it scrolls the page | a `Slider` over a `Progress`, a commit on every move |
| a stored picture that no widget uses | `<MediaTile markUnused>`: the picture clear, the word Unused and the red bin each on a small plate in the page's colour | an opacity class on a tile from the app |
| a page that has a list beside it (a settings page) | `<Panel>` > `<PanelPage>` > `<PanelHead>` + `<PanelBody>`, one `<PanelBand>` per line of sections (one or two), `<PanelSection title state line action narrow>` in it; `<PanelAnchor media>` where a person or a thing is the title; `<RowList>` for rows, whose thin lines skip a row that draws nothing. Rows, cells and tiles are flat by themselves on it and keep their plates in a dialog opened from it; `<AskRows>` with `<SectionRow asks>` in it, first in a list, keeps its plates because they wait for an answer. `sheet` fills a phone's screen to the glass and keeps the page clear of the notch and the home bar, `clear` is the room a dock covers, counted from the window's bottom edge and never less than the home bar, `floor` the part of it under a floating dock where nothing is drawn. In a window under 480 px high the `<PanelPage>` scrolls, head and all | a card per section, a plate per row, a border drawn by the app |
| the way to add one more, last in a set | `<AddItem shape="face\|cell\|wide\|square\|row" label name onPress busy ratio>`: one dashed outline and one plus, its word where the neighbours have their names | a dashed box by hand, a solid plus button in the section's head |
| a page of sections on a wallpaper, with no list beside it | `<SectionCard steady>` for each, `<ListRow alone>` for a row that is a section by itself; inside, items are `<SectionRow>` | a second background, border or radius on a section or an item |
| a setting that is on or off | `<SwitchRow>`: label and switch stay within 30rem of each other however wide the section is, and within its column on a `<Panel>` | a switch pushed to the far edge of a wide card |
| a tier plate beside a tile's word (Make, Pro) | `<IconTile plate={<TierBadge …>}>` | a badge placed over the tile by hand |
| a row's trailing value, whatever it is (a 0, a `Show`, a `Loading`) | `<ListRow meta>`: any JSX, an empty meta takes no room, and where both do not fit it wraps between its words before the name is shortened | a `meta` guarded by hand so a 0 vanishes |
| a settings card whose picture is itself a control, or one control over its picture's corner | `<GroupCard live corner>`: both stack above the card's link and take their own taps | a button positioned over the card by hand, a second link |
| a copy of a dashboard that keeps one shape whatever it holds, over a drawn wallpaper | `<DashboardPreview rows backdrop>`: `backdrop` frames the boxes like `wallpaper` | an aspect ratio set by hand, a wallpaper element under the preview |
| the ambient motion window | `startMotionWindow()` | an app-local timer writing `data-motion` |
| weather drifting behind content (snow) | `<AmbientScene scene intensity>` from `AMBIENT_SCENE_IDS`, mounted last in a positioned parent, above the backdrop layers and below the content; the snow is white, so it needs a dark or photo backdrop: it moves inside the motion window and rests still under reduced motion, `.reduce-blur` and a still preview | a falling-flake keyframe loop or a canvas in the app |
| a press-and-hold | `createHold({ onHold, onArm, onDisarm })`, its `down`, `move`, `up`, `cancel` on the pointer handlers (it spends the press and its release) | a `setTimeout` beside a `pointerdown`; `HOLD_MS` or `spendLongPress` by hand |
| copying text or an image | `<CopyButton>`, `useCopyText()`, `copyText()` / `copyImage()` (from the click; text still loading goes in as a promise) | `navigator.clipboard`, `document.execCommand("copy")` |
| a built-in wallpaper | a row in dash's background registry (`features/background/background-registry.ts`) | a wallpaper in ui |
| the app's navigation dock on any viewport edge, with paging and an arrival glow for newcomers | `<Dock placement="bottom\|left\|right" arrivedIds>`; a side edge pages vertically with the dots behind the icons on the outer side, taking no width; while editing, a six-dot grip at the start of the dock (top of a side dock, left end of a bottom one) carries it to another edge; `steady` on a page whose text scrolls under it: an opaque fill and no blur | a second dock component for the side, a glow keyframe in the app |
| editing the dock in place: remove badges, an add slot, drag to reorder, carry the dock to another edge | `<Dock editing onRemove onAdd onReorder onMovePlacement>` and `DockItem.removable`; reorder reports the full id order once on release (Alt+arrows move the focused item); `editLook="plain"` holds the items still, without remove badges and with an add slot like any item, and `open` gives the dashboard on screen its name and a pencil while every slot still fits | a separate edit screen, drag handlers or a jiggle keyframe in the app |
| tools beside the dock while a mode is on, or a control that belongs to the dock but is no item | `<Dock companion companionOpen>`: a second glass unit that grows out of the dock, above a bottom dock and under a side dock (so a side dock keeps its width), and adds to its measured size; `companionBeside` stands both in one row once the dock has 60rem of its own room; `<Dock lead>`: inside the glass before the strip, never paged away | a bar positioned against `--dock-height` in the app, a chip that pages with the items |
| a segmented pick in a column | `<ToggleGroup orientation="vertical">` | a column of buttons with a hand-drawn selection |
| pointing at a control while the user operates it | `<Spotlight>` (`blocking` on a targetless veil so the action inside the bubble is the only press that lands; a target taller than half the viewport places the bubble inside it, near the top, or at its foot with `within="foot"` when its head holds a close button; the bubble carries a tail toward its `anchor`, which defaults to `target` and may point at a different element than the hole) | a hand-rolled fixed overlay with a cutout |
| a key, press or default a part handles, so a sealed widget's host takes it at the event (a widget run in a Worker answers after the browser acted) | `data-claim` with `claimKeys`, `keepKeys` (keys it also stops), `selfKeys` (keys it takes only as their target), `prevent:<type>`, `stop:<type>`, as a prop on the part's own element; `createClaim` on an element another part renders (a collection root, a layer panel); a behavior that handles keys declares them itself, as `createCollection` does | a `preventDefault` with no claim beside it; a claim on a container whose content holds text fields |
| marking content that is a moment old and not live yet | `<StaleVeil shown>` as the last child of a positioned parent, with `STALE_CONTENT` (black and white, no transition) on that parent, surface tint included: a 40% veil in `--background` that fades in once on `--duration-state`, inert and `aria-hidden` (the host names and announces the state) | a hand-rolled dim `div`, a `backdrop-filter` grey, a looping pulse or a spinner over the content |

Server-run `.astro` markup imports `@glasshome/ui/solid` too: the `solid`
export condition hands Astro the source, and a component with no `client:`
directive renders to static HTML with no runtime shipped.

## Composition (the pillar)

Nobody reads a screen. A homeowner arrives with one question and hunts for the
answer; every rule here makes that hunt shorter.

1. **Edges place things.** Every element sits on at least two edges: a side of
   its surface, or an edge another element makes (an avatar's bottom, the row
   above). Text leads on the left, values and actions trail on the right, close
   enough to read as one line: a row with one control stops at 30rem, on a side
   panel a label and its control stand at most 200px apart.
   Centre only what nobody needs to read. Empty space is resolved by moving
   content onto an edge or making a new edge (a `Separator`, an aligned row),
   never by adding content to fill it or hiding actions in an overflow menu.
2. **Density is fixed by difference.** A long uniform list is
   grouped by what the homeowner looks for (area, day, person) under
   `SectionGroup` / `FieldSet`, and its rows vary with the visual of what they
   name. More spacing only makes the same wall longer.
3. **Show before you tell.** A concept with a recognizable visual wears it: a
   person is their `Avatar`, an area its icon, a state a `Badge`, a level a
   fill. One visual per concept everywhere, rendered by one component. A label,
   helper line or tooltip added to explain something is the last resort: it
   makes the screen harder to scan, and touch has no hover.
4. **Emphasis is contrast with neighbours.** A value at its default is quiet
   (`--muted-foreground`, no fill); a changed or active one earns the tone. One
   accent per view. To lift one thing, quiet what surrounds it.
5. **Glass means a unit.** A glass surface says "this floats on its own". Page
   sections are cards; a page that has a list beside it is one `Panel`, its
   sections flat and parted by space and thin lines. A panel that floats over a
   page and lets it through is glass too, and what stands on it is flat: rows and
   groups with no card of their own. Inside a surface that is
   already glass (dialog, sheet, popover, card), group with `SectionGroup`,
   `FieldSet` and `Separator`, and stop at one bordered row layer (`SectionRow`,
   `OptionCard`). A `Card` or `SectionCard` never goes inside another glass
   surface.
6. **Every section has an anchor.** The eye lands on a title, a picture with
   its name, or a person, at the section's left edge; the state stands right
   beside it and the button where the content ends. A page has two left edges
   at most, and the space between sections is at least twice the space between
   a title and what it names.
7. **A dashed outline means Add.** `AddItem` stands last in its set, in the
   shape of its neighbours; nothing else on a page is dashed.

## Text and target sizes

Text sits on eight steps: 12, 14, 16, 18, 20, 24, 28 and 32px, by Tailwind's
name where it has one (`text-xs`, `text-[1.75rem]`). Nothing a person reads is
under 12px, and only words or numbers that are part of a drawing leave the steps.
Gate `ui-drift` holds it.

What is pressed takes the size of its job, so a row stays a row:

| Tier | Drawn | For |
|---|---|---|
| Main | 44 to 56px | the one main action, dock items |
| Everyday | 36 to 40px | a row's controls, chips, head buttons |
| Quiet | 28 to 32px, 8px free around it | clear, sort, more |

28px is the least a press may land on. A control drawn smaller keeps its drawing
and takes a hit area (`relative after:absolute after:-inset-1`; behind the words,
`isolate after:-z-10`, when the control holds words that can be pressed too). A
press that is costly when it is wrong moves up a tier or asks first. A link inside
a sentence is text. `tests/harness/sizes.ts` measures every scenario; a target
that stays small has a row in its `a11y-gaps.json`.

## Dialog anatomy

A homeowner opens a dialog with one question: what is this asking me? The head answers it before any line is read.

1. **Head.** `*Head`: media (a toned icon per state, or the avatar when the dialog is about a person), a title of at most six words that names the outcome or the question ("Same person?", "Remove Anna?"), and at most one line of at most 90 characters and one sentence. No free children.
2. **Body shows the thing.** Avatars, a code, a preview, the choices. A paragraph of help becomes the thing itself, or a `Term` in the line.
3. **Left-aligned.** No `text-center`, `self-center`, `mx-auto` or a centred `flex-col` stack. A code or a QR may centre with a `dialog-anatomy-ok` reason.
4. **Actions live in the Footer**, right-aligned, primary last. A Body holds no `Button` except an icon button, a `CopyButton`, a link, an `Alert` action and a button inside a row (`SectionRow`, `li`, `OptionCard`, input group). A Head `action` is a step indicator, tabs, a close or a link, never the work.
5. **The Footer holds buttons**: no sentence, no `mr-auto`, no `justify-*`. A confirm is `ConfirmDialog`.
6. **A confirm names its object** in the title and its consequence in the line.
7. **A workbench** (a search palette, a catalog) has no Head and carries `aria-label`.

Held by the `dialog-anatomy` gate in apps and in this package.

## Motion (the pillar)

Motion is one system, not per-component flair. The rules are held by
`lib/motion-classes.ts` and the `--glass-*` transition in
`globals.css`, on the theme tokens `--duration-*` / `--ease-*` (zeroed under
`prefers-reduced-motion`):

1. **Colours never snap.** A tinted state change (checked, selected, hover, tone
   swap) morphs on `--duration-state`. Every glass surface gets this from the
   base rule; a surface that names its own transition says `transition-glass`,
   never `transition-all` (Chromium's `all` skips registered custom properties).
2. **Shapes morph, they do not appear.** A thing that opens grows out of what
   opened it: a picker or menu panel unrolls out of its trigger's box
   (`MORPH_MOTION`, `FIELD_MOTION`), a dialog rises into place (`MODAL_MOTION`),
   a card with sub-options grows to reveal them (OptionCard's drawer), an
   indicator slides and stretches (SelectionScope, position bars). Nothing is
   swapped in below or beside its origin.
3. **Children arrive with their panel.** Rows never animate one by one: the
   panel's own motion carries them. Animations that run beside each other and
   end at different times keep the main thread drawing every frame, and each of
   those frames restyles every animating element. New motion
   animates `transform`, `translate`, `scale` or `opacity`, which the compositor
   runs; `clip-path` and registered custom properties run on the main thread.
4. **Leaving is the same path, faster.** Contract on `--ease-contract` at half
   the arrival time. Pressables dip (`PRESS_DIP`).
5. **Ambient motion is an event.** A wallpaper or decorative loop runs for a
   window after mount or a touch, then freezes mid-phase; an idle screen
   animates nothing. `startMotionWindow()` (package root) holds
   `html[data-motion="live"]` for the window: 30 s, woken by `pointerdown`,
   frozen on tab hide. An ambient scene (falling snow) moves only in the
   scene window, `html[data-ambient="live"]`: it opens with the motion window
   on load and on return to the tab, and on `openAmbientWindow()`, never on a
   touch, so a scene never costs a scroll its frames. Dash wraps it as `createMotionWindow` for Solid's
   lifecycle; hub calls it directly. Light-DOM loops gate on that attribute,
   widget shadow roots on the inherited `--motion-ambient` (1 live, else 0)
   or, for a loop that can only pause, `--motion-play` (`running` live, else
   `paused`). The tokens go live only under `[data-motion-reader]`, which the
   widget realm puts on a widget whose styles name them: a custom property
   written on `html` restyles the whole page. A wrapper with `data-motion="still"` opts out: thumbnails are
   stills. A mode indicator is not decoration: it may loop for as long
   as its mode is on, provided the mode itself is bounded (dash leaves edit mode
   after three idle minutes). `.glass-edge-orbit` is that rim.
   An open modal pauses all of it under itself: once its open animation ends,
   `coverPage()` sets `data-page-covered` on the app's `[data-page]` root (never
   `html`), and a sealed widget's modal reaches it through the realm. An app
   without a `[data-page]` root gets no pause. A scroll under that mark is the
   modal's own, so `holdWhileScrolling` leaves the page's frost as it is.

`HOLD_MOTION`: hold progress. A fill grows out of the touch while held, dissolves once the hold fires, and drains back faster if let go early (holding the dock to change modes).

`DOCK_ARRIVE_MOTION`: a newcomer in the dock glows in the accent once and leaves nothing behind (`--duration-arrive`, zeroed under reduced motion).

`DOCK_EDIT_MOTION`: in dock edit mode every item sways a hair, neighbours out of step, rotate only; the item under a finger stands still, and so does every item under an open modal (`--duration-jiggle`, zeroed under reduced motion, where the remove badges and the dashed add slot still mark the mode).

`RISE_MOTION`: `MODAL_MOTION`'s twin for a surface that stays mounted; its closed state is a resting style, since a mount door's exit ends and leaves the element showing.

`TRAVEL_MOTION`: a mounted surface that follows its subject from place to place, transitioning translate and clip-path (the spotlight's hole and bubble as the target changes).

`DRILL_MOTION`: a page that drills in from the inline end (right in LTR, left in RTL) on translate alone, opaque the whole way, so the page under it never shows through. It enters on mount (`starting:`), unlike `RISE_MOTION`, which needs an element already mounted. It leaves the same path faster; closed is a resting style, reduced motion zeroes it through the duration tokens.

`VEIL_MOTION`: a cover, or a page swapped in place, fades in once on opacity over `--duration-state` and rests; nothing runs after, and reduced motion turns it off.

`WASH_MOTION`: a row the person was sent to takes a short tone wash on `--duration-state` that ends clear; nothing runs after, and reduced motion turns it off.

`createPresence({ present, element, exitMs })` is the mount door for a surface the app itself mounts and unmounts: `mounted()` stays true while `phase()` is `closing`, so the surface can carry `data-closed` and leave on its door's path before it unmounts. The exit ends on the surface's own transition or animation end, or after `exitMs` (pass the door's `MOTION_EXIT_MS` entry, such as `MOTION_EXIT_MS.drill`), so under reduced motion the zeroed duration hides it at once and the timeout unmounts it.

A new component with an open, pick or reveal state uses these doors before it
gets any motion of its own; a motion need none of them covers is added to
`motion-classes.ts`, not written inline.

## Prop language

- `tone` — a CSS **color** string on glass primitives (`Badge`, indicators).
  `Alert.tone` is the one semantic enum (`info|warning|success|destructive`);
  it keys the `ALERT_TONES` table.
- `size` — one scale: `sm`, `md`, `lg`. `md` is the middle step and the
  default on every sized control (`Button` adds `touch` (a 44px word button for a
  page's own action, such as a group's footer), `icon`, `icon-lg` (a 44px
  touch target for a page's own control, such as a group's back), `xl`, `none`;
  `Alert` has `sm` and `md`). `CONTROL_H` keys are `sm`, `md`, `lg`.
- `value` + `onChange` — every value control (`InputOTP`, `PickerSearch`,
  `AreaPicker`, `EntitySelector`, `Select`, `Tabs`, `Slider`, ...) takes the
  current `value` and reports the next one through `onChange(value)`. A control
  that holds several takes `multiple` and a `value` array, never a second prop name.
- `as` — polymorphic element/component. Never `component`.
- `variant` — cva **style** axis only. Layout choices get their own prop
  (`Tabs.layout = "stack" | "split"`). `Button`'s `outline-destructive` is the
  outline glass in red words, for a press that removes or leaves (a group's
  Sign out, a title's Remove); the filled `destructive` is a dialog's confirm.
- Every rendered part carries `data-slot="<component>-<part>"`
  (bottom-sheet's `data-sheet-*` attributes are functional drag hooks, not
  slots).
- All color comes from theme vars (`var(--primary)` etc.). No hex/oklch
  literals in components except neutral black/white shadow alphas.
- Text chrome (`Badge`, `CountPill`, `SectionMeta`, `SectionCard.subtitleClass`)
  merges the caller's classes through `cn`, so `class="text-sm"` is the
  sanctioned size door for a desk-distance surface. The default register stays
  `text-xs`; no component grows a `size` prop for this.

## Extending the system

Checklist for a new component:

1. Wear an existing surface recipe (or compose `.glass` + knobs). If a new
   surface is genuinely needed, add it as a named recipe in `lib/`, once.
2. Props follow the language above; class merging via `cn(...)`, pass-through
   `class` last.
3. `data-slot` on every rendered part.
4. Astro twin only if server-rendered pages need it; share every class string
   through a pure `lib/` file, never duplicate it.
5. Export via `src/solid/index.ts` (components, anything importing `solid-js`) or root
   `src/index.ts` (class recipes, motion, framework-free functions): one entry per name.
6. Register a specimen in the gallery (`dev/groups/*` in this package). A
   component with behaviour also gets a harness folder (`dev/HARNESS.md`).
7. Comments: only constraints the code cannot express (rendering bugs worked
   around, cascade requirements, a11y invariants). One line each.

Guards: `bun run check:tokens` (theme.css ↔ tokens/presets.ts sync) here;
`bun gov check --only ui-drift` in dash (deny-by-default drift scan for every app; escape with a
`ui-drift-ok <reason>` line comment only for genuinely bespoke art).
