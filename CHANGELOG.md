# Changelog

## Unreleased

Hand-written; drop this section once release-please cuts the version from the commits.


### Bug Fixes

* **glass:** a material term the theme sets to 0 (sheen, relief, glow, inner glow, inset) costs nothing: each term is its own property and a style query swaps it for nothing. Overlays drop the frost grain, and `enter`/`exit` stop animating `filter`.

* **glass:** only surfaces blur. Buttons, toggles, tab and segment tracks, alerts and badges stop blurring, and a surface inside another surface (a card in a dialog, a widget shell in a card) stops blurring too; a material preview keeps its blur with `data-material-preview`. A control on no surface takes the opaque `--card` fill reduce-blur already gave it. `CARD_KNOBS` and `OVERLAY_KNOBS` add the class `surface`, and the literal types of `TRACK_SURFACE` and `ALERT_CLASS` change with their classes.

* **theme:** relight the light-theme semantic roles to pass WCAG AA. `--success`, `--warning`, `--destructive` and `--ring` were high-lightness values tuned for the dark ground, measuring 2.81:1, 2.09:1, 3.59:1 and 3.50:1 against the light `--background` — under the 4.5:1 text floor (3:1 for a focus indicator). Hue held, lightness dropped: now 5.24:1, 5.17:1, 5.21:1 and 4.68:1 (5.56 / 5.49 / 5.53 / 4.97 against `--card`), and white on the destructive fill goes 3.85:1 to 5.59:1. Dark theme unchanged.

* **switch:** stop an off switch reading as on. The thumb was painted `var(--primary)` in both states, so an unchecked switch showed a filled accent knob; off now takes `--muted-foreground`.

* **input:** stop light-theme fields reading as disabled. A field fill of L=0.9 under an L=0.995 card is the nine-point drop this library spends on `disabled`, and the 60%-alpha edge left nothing else to read the boundary by. `INPUT_SURFACE` now takes its fill and edge from a theme-owned `--field` / `--field-edge` pair: light fields sit at the card with a solid `--border` edge, dark fields keep the dug-out `--input` fill and the soft edge, and `.glass-sink` still supplies the recess in both.


### Features

* **input-classes:** add `FIELD_CHROME`, the recipe SPEC.md already documented. Toggle chrome and rails (checkbox box, radio ring, switch track, slider rail, chart wells) wear it and stay keyed to `--input` in both themes, so they keep reading as empty wells now that fields do not.

## [2.9.0](https://github.com/glasshome/ui/compare/v2.8.0...v2.9.0) (2027-01-02)


### Features

* a plain editing look for the dock, the open item with its name, and its companion beside it ([933e6f0](https://github.com/glasshome/ui/commit/933e6f0f3b0083b57ecb3d53a6ca8baab14082a9))
* dock editing parts and a setup form that fits a side page ([10ca50d](https://github.com/glasshome/ui/commit/10ca50d3b1ef63c533cd13fbff408436a52e511b))
* **dock:** the open item can say whether its page is open ([d1d1052](https://github.com/glasshome/ui/commit/d1d10521a4845c1152c26c7c8b28b82abb1fd581))
* **schema-form:** picture choices stand in a grid; the open dashboard keeps its pencil where the dock pages ([e9ddc02](https://github.com/glasshome/ui/commit/e9ddc02ffea2bd809a132523aa3123f5866d44d9))
* **spotlight:** a bubble can sit at the foot of a tall target ([73101f2](https://github.com/glasshome/ui/commit/73101f2920089b6b52d0eadfa5d3df7df9e2ab9b))


### Bug Fixes

* **dock:** an open item that is taken away no longer stops the dock; a picker's clear button is part of its field ([b2ee8e5](https://github.com/glasshome/ui/commit/b2ee8e56a16e65884635703b9511a58def31ef5a))
* **dock:** show a name only once its room is measured ([07d3f5f](https://github.com/glasshome/ui/commit/07d3f5f1f5cb8d291234eb7cd1f914aa9cd53789))
* **dock:** the open item has room for its name in the first frame ([7e2fb43](https://github.com/glasshome/ui/commit/7e2fb43db544430a30438a64e1ef5d6c731bc274))
* **dock:** the open item reads its pressed state once ([7ffd3d5](https://github.com/glasshome/ui/commit/7ffd3d59d4aff68eb2d03b4fa5e8027236b3946a))
* **face-toggle:** a name takes two lines before it is cut ([70481d9](https://github.com/glasshome/ui/commit/70481d9f0eea8ad4a2de9128a13344e57fb88de5))
* **motion:** the home's reduced motion starts no transition at all, as the system setting does ([9da1eec](https://github.com/glasshome/ui/commit/9da1eec89c7467a45ed5fa88b6f16132169dc893))
* **schema-form:** a switch reads the line that explains it; the layout check knows a row pressed as a whole ([977d1e3](https://github.com/glasshome/ui/commit/977d1e33c924e337bcd7bc31e0262f9da43c2f6e))

## [2.8.0](https://github.com/glasshome/ui/compare/v2.7.1...v2.8.0) (2027-01-01)


### Features

* the docked panel works as dash's side panel ([176c378](https://github.com/glasshome/ui/commit/176c37856d1576b11069f217f4ded00b0a122c0a))

## [2.7.1](https://github.com/glasshome/ui/compare/v2.7.0...v2.7.1) (2027-01-01)


### Bug Fixes

* a copy's focus names why it runs outside Solid ([da55de8](https://github.com/glasshome/ui/commit/da55de83c3e5361c736d1433c0fab907b44fc0da))
* the root entry loads no Solid, and toasts use the page's own font ([0cd9306](https://github.com/glasshome/ui/commit/0cd9306a659f9f8ca32287a17a9e840fd8343285))
* the root entry loads no Solid, so a page script can copy text without it ([5132c96](https://github.com/glasshome/ui/commit/5132c967c284a196020ce9cceb72a4ac96e5fab0))
* toasts use the page's own font ([64ae01d](https://github.com/glasshome/ui/commit/64ae01d79ea8dcaa490d049701e3da9467915cf0))

## [2.7.0](https://github.com/glasshome/ui/compare/v2.6.0...v2.7.0) (2027-01-01)


### Features

* a neutral look for what is chosen, quiet glass and clear edges ([bf9987d](https://github.com/glasshome/ui/commit/bf9987d3845d6875c142b64ad0af1603c7f0a785))
* **dock:** the dock and a glass docked panel wear glass that reads over any wallpaper ([0f55839](https://github.com/glasshome/ui/commit/0f558390ff544130e8a1d6bd41a0983fcbcbea9e))
* **selection:** a choice wears a neutral plate, and the theme's color is left to presses and what is on ([e5ef280](https://github.com/glasshome/ui/commit/e5ef280b07f46d74c2714f2d7bf07318d25c2305))
* **sizes:** nothing pressed is under 28px, and an empty field or a control that is off is found by its edge ([559e912](https://github.com/glasshome/ui/commit/559e91220f1471f201d17fd6428e3f5135769ac4))
* **tokens:** Glass ships without gloss, and materials compare by what they draw ([a4c9eb0](https://github.com/glasshome/ui/commit/a4c9eb0069d187339ccaa044aecde21ec70e961b))
* **tokens:** overlayGlass solves a glass panel's fill and quiet text ([3f4ba20](https://github.com/glasshome/ui/commit/3f4ba20399e172ac040c1c80eee8073d313a7d6e))
* **type:** every word ui draws sits on a size step, 12px at least ([7a815c1](https://github.com/glasshome/ui/commit/7a815c124d6f2412f3ac2b4eb3642bd80150d81f))


### Bug Fixes

* **glass:** choices, the dock and quiet words read in a home's own colors and in every material ([f9d37b4](https://github.com/glasshome/ui/commit/f9d37b442407a1058ee79c47ba574f353ba2ed39))
* **group-card:** a long name keeps its last letters beside its badge ([792584d](https://github.com/glasshome/ui/commit/792584dda2f3e651a8a0457d9f74b1d13bfbd3c3))
* **panel:** a header's action stands under a title it leaves no room ([eda7e7b](https://github.com/glasshome/ui/commit/eda7e7b68bc7e48ca937d59195f21362635a609c))
* **panel:** a title whose action stands under it is level with its neighbor ([9670d8c](https://github.com/glasshome/ui/commit/9670d8c5a70803a25a7d2952e99d43fbb923af8c))

## [2.6.0](https://github.com/glasshome/ui/compare/v2.5.0...v2.6.0) (2026-12-30)


### Features

* the parts for the new Settings and widget browser ([075478e](https://github.com/glasshome/ui/commit/075478ea81173bc88f02d1b35a03b610d518f26c))


### Bug Fixes

* **button:** filled buttons read at every tint and wash a creator can set ([127d746](https://github.com/glasshome/ui/commit/127d74687e726cf35bf39f9710066df02c05c434))
* **button:** on a raised face in light, a filled button wears its own colour ([971a108](https://github.com/glasshome/ui/commit/971a1085861e8083c0b4266805f986e11f7b80fb))
* **focus:** the focus ring stands 3:1 or more in every theme, and shows on a picked swatch and preview tile ([b1fd3fc](https://github.com/glasshome/ui/commit/b1fd3fc082841bb1af5db9e1ef38d9afae555566))
* **glass:** filled buttons read at every dial of the studio, and every glass control shows its focus ring ([66db3b7](https://github.com/glasshome/ui/commit/66db3b793290b805aaa862bb5a5e612317200622))
* **info-strip:** a fact already on show keeps its place when another one arrives ([45546dc](https://github.com/glasshome/ui/commit/45546dcbadc5b4d75bad3430c84ffcbdfabd4c75))
* opening and closing a modal writes to the page only what changed ([56f9bd5](https://github.com/glasshome/ui/commit/56f9bd51ca6d99dc5914f46618fcbf0e10b7a425))
* **select:** the open list's focus ring follows the panel's corners ([36da37b](https://github.com/glasshome/ui/commit/36da37b1543d9ddff37623ae49fc970691c876f0))
* **widget-stage:** the cells are built at once and drawn when the stage is measured ([5bf34cc](https://github.com/glasshome/ui/commit/5bf34cc18663e2a8a438693607f496a9317cfa89))
* **widget-stage:** the picture's first drawn size is its own ([3664c3d](https://github.com/glasshome/ui/commit/3664c3d2dd13466c45eabe36af38a6d2d32c1ca9))


### Performance Improvements

* **glass:** the focus ring appears at once, inside every component's restyle budget ([f537303](https://github.com/glasshome/ui/commit/f53730308ed40a91debce7a1f536353145a9d39a))
* **widget-stage:** the cells' places are built in one pass ([d674af8](https://github.com/glasshome/ui/commit/d674af885a5e35e4332ff7e156b55ffe8bbc6972))

## [2.5.0](https://github.com/glasshome/ui/compare/v2.4.3...v2.5.0) (2026-12-27)


### Features

* **theme:** publishScrollbarGutter states the scrollbar's width before the first sheet opens ([8803bc8](https://github.com/glasshome/ui/commit/8803bc83b93bd3a03f4d28ab38ff0f1d4e26a75c))


### Bug Fixes

* **focus:** opening a dialog lays the page out once ([aa67ee4](https://github.com/glasshome/ui/commit/aa67ee46b69616ada3edba8f353e6e84bcf9509d))
* **focus:** the trap's edges stand beside the panel while it is mounted, so opening and closing add no node ([dd988cf](https://github.com/glasshome/ui/commit/dd988cf6a90ebf2f1ea50643c7c2d16d2a8057b9))

## [2.4.3](https://github.com/glasshome/ui/compare/v2.4.2...v2.4.3) (2026-12-26)


### Bug Fixes

* **deps:** pin widget-contract 1.2.0 ([6210ae8](https://github.com/glasshome/ui/commit/6210ae8c150bedf1938935d072d60a172075e09e))
* **deps:** pin widget-contract 1.2.0 ([d46f6f5](https://github.com/glasshome/ui/commit/d46f6f57040fdc174c0c498c50ca546170b6c982))

## [2.4.2](https://github.com/glasshome/ui/compare/v2.4.1...v2.4.2) (2026-12-22)


### Bug Fixes

* **i18n:** compiled French catalog matches its source ([9fee940](https://github.com/glasshome/ui/commit/9fee94095ebd7238d940fc9121a388a930598cd8))
* **i18n:** French talks to you as tu and says dashboard ([3de35d0](https://github.com/glasshome/ui/commit/3de35d04f23f46ea5449c8e781010bd1fdfd7b58))
* **i18n:** French talks to you as tu and says dashboard ([6fbe56a](https://github.com/glasshome/ui/commit/6fbe56ad4ff97bf3273812d0bce56f7d23393ab7))

## [2.4.1](https://github.com/glasshome/ui/compare/v2.4.0...v2.4.1) (2026-12-19)


### Bug Fixes

* **deps:** pin widget-contract 1.1.0 ([1d56f45](https://github.com/glasshome/ui/commit/1d56f456e17b4a420669c3f5395f1fc5f3bfe7b7))
* **deps:** pin widget-contract 1.1.0 ([5552032](https://github.com/glasshome/ui/commit/5552032c9bb6fb681009d37b9b522a30140d5e9d))

## [2.4.0](https://github.com/glasshome/ui/compare/v2.3.2...v2.4.0) (2026-12-17)


### Features

* **ambient:** snow settles on each pane's top and piles in its corner ([7517a2d](https://github.com/glasshome/ui/commit/7517a2d8cad04c062619a47c05e12c2058264574))
* **material:** Frosted reads as frosted, milkier and calmer than Glass ([397136a](https://github.com/glasshome/ui/commit/397136a79acdfcfd34bd7a133836fcb25c4fcc04))
* snow settles on each pane and piles in its corner, and Frosted frosts ([105dc73](https://github.com/glasshome/ui/commit/105dc738b644e2b869d137dce4bc41aa13d8c07f))

## [2.3.2](https://github.com/glasshome/ui/compare/v2.3.1...v2.3.2) (2026-12-16)


### Bug Fixes

* **button:** xl grows to hold a label that wraps ([d7f5885](https://github.com/glasshome/ui/commit/d7f5885503705f1cf924003546c34e4e5b63a84c))
* **radio-group:** a word longer than the option breaks inside it ([b682a88](https://github.com/glasshome/ui/commit/b682a8813f4a60c00359c3270a629f24af5c3421))
* the xl button and radio options hold labels that wrap ([675f9bc](https://github.com/glasshome/ui/commit/675f9bc8bbcf22363cbf299381e5cce3be3fee2a))

## [2.3.1](https://github.com/glasshome/ui/compare/v2.3.0...v2.3.1) (2026-12-16)


### Bug Fixes

* **styles:** the ambient layer's loop and pause survive minifying ([ae6cc6b](https://github.com/glasshome/ui/commit/ae6cc6b5eaa935f047f9fe91b9a331b15f1c4808))
* **styles:** the ambient layer's loop and pause survive minifying ([af878e7](https://github.com/glasshome/ui/commit/af878e7880b390ec202b3a0f0decf3b6e891e69f))

## [2.3.0](https://github.com/glasshome/ui/compare/v2.2.1...v2.3.0) (2026-12-15)


### Features

* **media:** an announced refusal shows nothing of its own ([#219](https://github.com/glasshome/ui/issues/219)) ([d51cf16](https://github.com/glasshome/ui/commit/d51cf16065e922e3b50c3ff094d5599d85eecc77))

## [2.2.1](https://github.com/glasshome/ui/compare/v2.2.0...v2.2.1) (2026-12-15)


### Bug Fixes

* **icon:** a failed icon batch is asked again instead of cached as missing ([#216](https://github.com/glasshome/ui/issues/216)) ([3efbb7f](https://github.com/glasshome/ui/commit/3efbb7fbc7e1008316517994a34fef54809079b8))

## [2.2.0](https://github.com/glasshome/ui/compare/v2.1.0...v2.2.0) (2026-12-14)


### Features

* **glass:** .glass-backdrop layer and motion holds that drop it while the page moves ([a5cc02d](https://github.com/glasshome/ui/commit/a5cc02d0bafd4b6de11a119ce5ed49a98aace797))
* **glass:** CARD_BLUR_LAYER owns the blur layer's filters beside CARD_BLUR ([bb347ff](https://github.com/glasshome/ui/commit/bb347ff72d6ae3d17cbcabba2921b43de4639436))
* **motion-hold:** holdFromMark holds from a mark until its animations end ([7ea28e6](https://github.com/glasshome/ui/commit/7ea28e622eeaf2960449bd3ffdb34d66f3ca9efd))


### Bug Fixes

* **button:** hold busy and current in one memo ([e1441be](https://github.com/glasshome/ui/commit/e1441bee3ea4002ca469875ef5c5566ded643fbb))
* **glass:** hold while any finite overlay animation or transition runs, without the landing blink ([7bdafdc](https://github.com/glasshome/ui/commit/7bdafdce08f267f6467149fab8186c07e6af05c0))
* **glass:** overlays keep the frost's flat lift, so a dark sheet's title holds 4.5:1 ([67b1302](https://github.com/glasshome/ui/commit/67b1302c6bb32ed5b79ac56f0cefb8e7080d85a7))
* **icon:** a hydrating icon renders the server's shape, so the ids after it line up ([2ceae30](https://github.com/glasshome/ui/commit/2ceae3070dbd0ba51e767a13bd1f2d4df34f15ac))
* **motion-hold:** a still finger lets the frost back; a layer holds for keyframes only ([97c85b3](https://github.com/glasshome/ui/commit/97c85b303c6feffae01a4cf249189f3cb13e0443))
* **toggle-group:** the item's balance mark reads its attribute name from balance-rows again ([121c61b](https://github.com/glasshome/ui/commit/121c61b877c89405e78a579b829c2fe15aefa886))


### Performance Improvements

* **button:** a fixed native button renders its element directly, and ButtonRoot owns busy and current ([be79d77](https://github.com/glasshome/ui/commit/be79d77ae357338948152f19ff72e627cf2f323d))
* **focus-scope:** a sealed widget's focus walk is one call its host runs on the page ([763abae](https://github.com/glasshome/ui/commit/763abaef3f80c55b97456193bceec00e7a02f106))
* **focus-scope:** number a focus walk's moves, so a sealed host stops it at the first the page takes ([533665f](https://github.com/glasshome/ui/commit/533665f5df864a860af566a2484053af1165aa2a))
* **glass:** a control keeps its stacking context without the blur, so a press lays out nothing ([3460c43](https://github.com/glasshome/ui/commit/3460c43bbeac6d57081c1e203441c8174f7b6b76))
* **glass:** cheaper glass, motion holds, leaner Button, Icon and spreads ([35d2208](https://github.com/glasshome/ui/commit/35d220821f95c272b971d123f69c81c550bdcd16))
* **ui:** hoist JSX merge spreads into constants; Icon draws a static svg ([f6c2142](https://github.com/glasshome/ui/commit/f6c21429a70a985ce3105ef24ae755873333efbc))
* **ui:** spread named values in face toggle, glyph tile and select ([c9c1222](https://github.com/glasshome/ui/commit/c9c122237858d41df3ad136c5d13275a51b0f77f))

## [2.1.0](https://github.com/glasshome/ui/compare/v2.0.2...v2.1.0) (2026-12-13)


### Features

* **schema-form:** fold advanced fields under More settings, show short choices as buttons, keep an unset number empty ([d898096](https://github.com/glasshome/ui/commit/d898096eccbd7941e6095b59a12df36ecf3bb736))
* **schema-form:** settings read at a glance, with a More settings fold and short choices as buttons ([abac312](https://github.com/glasshome/ui/commit/abac312fc8fc75a106b28d8e3557135c117d8892))
* **theme:** headings wrap balanced and body copy wraps pretty, so no line ends on one word ([72f1dab](https://github.com/glasshome/ui/commit/72f1dab2711c8453000e831f26a91dddffe3989d))


### Bug Fixes

* **dialog:** a head with no line centres its title on the media ([8c6a119](https://github.com/glasshome/ui/commit/8c6a119068cf26ec7cfcd591544072e9f74ca9e0))
* **dialog:** a head's line runs under the action, so a short line stays on one row ([ea12e85](https://github.com/glasshome/ui/commit/ea12e85681db620a451578adba9a9ceb50121e9a))
* **icon-picker:** name the chosen icon in words and prompt a search when empty ([72a3aa0](https://github.com/glasshome/ui/commit/72a3aa00aeeade99c4ed9dbe6f662300b2eb6310))
* **schema-form:** pick-several choices are a grid of checkboxes ([a9719c5](https://github.com/glasshome/ui/commit/a9719c5001f2fa4913ebe05ea6a2f36f56ecd7ca))
* **schema-form:** yes/no fields sit on one row with their switch, and unlabelled choices read as words ([c04f472](https://github.com/glasshome/ui/commit/c04f4726abacff4627872f758a9b7cefff8d30e5))


### Performance Improvements

* **harness:** guest poll rows re-set after the settings fold, choices and dialog head ([73b5298](https://github.com/glasshome/ui/commit/73b529828a343e604e3e8b3dcfdd906ad15a731a))

## [2.0.2](https://github.com/glasshome/ui/compare/v2.0.1...v2.0.2) (2026-12-12)


### Bug Fixes

* **ui:** refs go through createSlot and teardown that writes returns from onSettled; solid 2.0.5 ([a768e7c](https://github.com/glasshome/ui/commit/a768e7ceb2190cfe2b93170f1448b4c59c40c5ef))
* **ui:** signals a part clears on disposal take owned writes ([5411dd9](https://github.com/glasshome/ui/commit/5411dd96375455995e6f8d00ee9ffc5b33cdd208))

## [2.0.1](https://github.com/glasshome/ui/compare/v2.0.1-rc.1...v2.0.1) (2026-12-10)


### Bug Fixes

* **deps:** pin the SDK 2 stables ([301ca11](https://github.com/glasshome/ui/commit/301ca1155246ab780da87da34800f273d295a3ef))
* **deps:** pin the SDK 2 stables ([944e031](https://github.com/glasshome/ui/commit/944e031901f8b8930cadae255d41d8f72c055551))

## [2.0.1-rc.1](https://github.com/glasshome/ui/compare/v1.48.0...v2.0.1-rc.1) (2026-12-10)


### Features

* **schema-form:** a field error draws under its own control ([c43c47e](https://github.com/glasshome/ui/commit/c43c47e3a1ed98528ac440db392e09c51c3929c8))
* **schema-form:** a setting shows only while its when condition holds ([fb615ef](https://github.com/glasshome/ui/commit/fb615ef840039e6820948e73a8153182bc385e82))
* **schema-form:** a switch says Off and On ([3cfca66](https://github.com/glasshome/ui/commit/3cfca6610b0d6784b86edb9e3ea818802794d44c))


### Bug Fixes

* a radio group is one focus stop, its checked radio, before its roving tabindex lands ([b098840](https://github.com/glasshome/ui/commit/b09884045e8e988b8f7ddd766eef0af12183afd2))
* a radio group whose checked radio is disabled stops on its first usable radio ([5ca3b43](https://github.com/glasshome/ui/commit/5ca3b4335a8504eaed865f347eedcdfb07bdd083))
* **api-baseline:** follow owned re-exports, split a const's own type, resolve a module reached twice ([b00b2cf](https://github.com/glasshome/ui/commit/b00b2cf5563128922bab61a12233a847bc6ed88b))
* **carousel:** a stopped release ends the drag; a kept value waits for its slide ([a853b69](https://github.com/glasshome/ui/commit/a853b693efee5421594776f021821b4db2e0fe8b))
* **carousel:** drags end outside, nothing replays, loops go the short way ([5e09f68](https://github.com/glasshome/ui/commit/5e09f689fee109e70d21ba72bdd5fd005ab82b21))
* **carousel:** finger swipes work, a drag is heard wherever the mouse goes ([fafbcb8](https://github.com/glasshome/ui/commit/fafbcb8d263fafc008f6c55122e52dfa0b56276f))
* **carousel:** slides move by CSS and nothing is measured ([6488b0b](https://github.com/glasshome/ui/commit/6488b0b30923cc5d1e56ea5714549bda79bcec9a))
* **deps:** pin the SDK 2 release candidates ([8a1259f](https://github.com/glasshome/ui/commit/8a1259fc00f0bd4fe31c7674f91cde9e4366e17a))
* focus lands on a pick-one's checked option; carousel dots are tabs ([dcf6257](https://github.com/glasshome/ui/commit/dcf62572031bdb9f76168efb5cba8c94b0a7d001))
* **gallery:** the coverage allow list names the exports whose specimen is their parent or their module ([47199df](https://github.com/glasshome/ui/commit/47199dfc5f7707b043fdd7a92aab5ada6175b174))
* **schema-form:** parse when, decide each setting once, and read hidden tests as unknown ([20086ac](https://github.com/glasshome/ui/commit/20086ac59dc8a2d5f1239ce4dd7db1a6e3c09fa4))
* **ui:** solid-reactivity reads the oxlint disable form and an explicit cleanup return ([88b1581](https://github.com/glasshome/ui/commit/88b15813ea1a8a51ab8703a4720dde434a8712d4))
* **ui:** the carousel reads focus from the focus tracker, not activeElement ([ad10fc6](https://github.com/glasshome/ui/commit/ad10fc6c03d6e35e96a8b64f7ad65bb75764d39d))
* **ui:** the carousel's arrow-key focus moves without tracking ([099cfcc](https://github.com/glasshome/ui/commit/099cfcc8e5d7fe0d60a5addc8cc36a4833128d6b))
* **ui:** the dock companion blurs its focused button before it hides from assistive tech ([51e2292](https://github.com/glasshome/ui/commit/51e2292d55a728c59a67815c6a160ea5f6065858))

## [1.48.0](https://github.com/glasshome/ui/compare/v1.47.0...v1.48.0) (2026-12-06)


### Features

* **ambient-scene:** a pane plane draws what the scene leaves on each glass pane, and snow leaves frost in the corners ([2a1968f](https://github.com/glasshome/ui/commit/2a1968f85b9ac90b76b241ad0d6c13206faf02ad))
* **ambient-scene:** a scene splits into a back and a front plane, and the front shows only while it falls ([fb434ef](https://github.com/glasshome/ui/commit/fb434ef333bb2b3205b3ac5da4aa73dcfd079426))
* **ambient-scene:** a swatch packs the scene four times tighter, so a thumbnail of it shows the snow ([d7525eb](https://github.com/glasshome/ui/commit/d7525eb0b70ba1d5b6ab3b65c6ef210892192fe4))
* **ambient-scene:** AmbientScene draws seeded snow behind content, falling only inside the motion window ([139002b](https://github.com/glasshome/ui/commit/139002bd6639b8c5fd5d73b7e9ccd6bb6b1725db))
* **ambient-scene:** each pane grows its own frost from a seed ([7bf4722](https://github.com/glasshome/ui/commit/7bf4722088fde3233bf9b524a616f21c831c8fdc))
* **ambient-scene:** snow scene with frost, played in its own scene window ([3915862](https://github.com/glasshome/ui/commit/3915862dddd713562af9eeae46fd68a40f25f066))
* **motion:** ambient scenes move in their own scene window, opened on load and return, never by a touch ([1b3f4fc](https://github.com/glasshome/ui/commit/1b3f4fc7d775681ab4ad27e0d37d0aa69ef7db50))
* **theme-colors:** BackgroundConfig carries an optional ambient scene ([ed442d8](https://github.com/glasshome/ui/commit/ed442d86cc8f3cfa5e38f6df2abde1b5698050b7))
* **theme-recipe:** a theme carries its ambient scene beside its material, with a when that names its trigger ([b5cd694](https://github.com/glasshome/ui/commit/b5cd694230c77b02c7d125b28926072c2de6dc5e))
* **ui:** AmbientScene names its scene and intensity as data attributes ([ad62830](https://github.com/glasshome/ui/commit/ad62830446a4adc072a9854fd97d4635af34325b))
* **ui:** Button current marks the choice already in effect without claiming work runs ([9d265bd](https://github.com/glasshome/ui/commit/9d265bd8df89bc13ecc13d6a7e59bc6e3914cbf9))


### Bug Fixes

* **ambient-scene:** snow falls as three tiled layers, so the flakes per square of screen match on a card and a dashboard ([2ea6102](https://github.com/glasshome/ui/commit/2ea6102513a494ced555b32707070b43e8075b17))
* **styles:** the frost ferns move to their own stylesheet, @glasshome/ui/styles/ambient-frost ([a8bca5e](https://github.com/glasshome/ui/commit/a8bca5e67056dbc64125f2bfd627a14a1308d70e))
* **styles:** the frost rules travel with the fern art in ambient-frost.css ([14e349b](https://github.com/glasshome/ui/commit/14e349be57928222318a01fb0ac07750cd491dd4))
* **ui:** the types check skips the ambient-frost stylesheet export, which carries no types ([1360976](https://github.com/glasshome/ui/commit/136097632296ada09bad43f1c1f6833e5abed3c5))

## [1.47.0](https://github.com/glasshome/ui/compare/v1.46.0...v1.47.0) (2026-12-01)


### Features

* LocaleProvider takes a catalog in hand; catalogs use the contract's build door ([f9cf52e](https://github.com/glasshome/ui/commit/f9cf52e38a0d5c6bf164d2e62e07cdd7a4a10b56))

## [1.46.0](https://github.com/glasshome/ui/compare/v1.45.0...v1.46.0) (2026-11-26)


### Features

* **dashboard-preview:** a tile may carry a srcset, and asks for its share of the board's width ([8e6b81e](https://github.com/glasshome/ui/commit/8e6b81e5fe3c3677c55b2d19527238e280f9dcc2))
* **dashboard-preview:** a tile may carry a srcset, and asks for its share of the board's width ([ffaf342](https://github.com/glasshome/ui/commit/ffaf34247f7fc1e73df0b3136c7d38980a1cde27))


### Bug Fixes

* **anchored:** a part re-places when its own size or its anchor's changes ([c10b9dd](https://github.com/glasshome/ui/commit/c10b9dd5dcb286c181ea9299c0c4cd273f28a373))
* **anchored:** a part re-places when its own size or its anchor's changes, so a part measured before it laid out (the widget realm's Worker answers the last size the page sent) lands centred ([0d28f5e](https://github.com/glasshome/ui/commit/0d28f5e6d67278f5b90f8f2baaf1efb0e4c07b20))
* **collapsible:** content opens and closes on a grid row from 0fr to 1fr, so the motion reaches the content's own height in every engine without measuring it ([f7f45d7](https://github.com/glasshome/ui/commit/f7f45d717a64775f87e2d585f10cf0af96c9a441))
* **collapsible:** content opens and closes on a grid row, so the motion reaches its own height in every engine without measuring ([8152545](https://github.com/glasshome/ui/commit/81525458fa26c0e89938639b9adfd4e8aef51381))
* **collapsible:** the open and close motion runs to auto when the content's size was never measured, so a sealed widget's accordion grows smoothly instead of jumping at half time ([987abe3](https://github.com/glasshome/ui/commit/987abe35a767bec915b9cd053207264fd83e26f7))

## [1.45.0](https://github.com/glasshome/ui/compare/v1.44.6...v1.45.0) (2026-11-24)


### Features

* **i18n:** one form of address per language ([71b317f](https://github.com/glasshome/ui/commit/71b317fb0416a046b8bb0bc059cd9fac6707a0fc))
* **locale:** LocaleProvider and catalogs in four languages ([30c4d9a](https://github.com/glasshome/ui/commit/30c4d9ab3dc1704875e9162a9bff975cce24189c))
* parts declare what they take from an event in data-claim ([a76bcc2](https://github.com/glasshome/ui/commit/a76bcc2a87eee7e2d4d5c177e8df36048b9977e3))
* **select:** busy state ([fd94754](https://github.com/glasshome/ui/commit/fd947546bc102908ac13bbabaa765c972bfeab9f))
* **select:** busy state ([5ef7c8d](https://github.com/glasshome/ui/commit/5ef7c8d6a84e856d6f0b663bdfc9fc593a9a9f16))


### Bug Fixes

* **deps:** @glasshome/ui/testing accepts vitest 5 beside 4 ([61d4b95](https://github.com/glasshome/ui/commit/61d4b954c045b9f807d49d0f7ae1e2c423b9f419))
* **dock:** a paging strip sits at its start from its first frame ([2c09110](https://github.com/glasshome/ui/commit/2c09110fc072ecae1f5d631e873eafe6c2f4e8de))
* **dock:** a paging strip sits at its start from its first frame ([ae6bfb2](https://github.com/glasshome/ui/commit/ae6bfb27e07bbb988da9ea5c129129cfcac25a55))
* **locale:** en-US with no provider, grouped counts ([8db5d86](https://github.com/glasshome/ui/commit/8db5d86c76708c6fe6e71235e3d60f9461d10285))
* **test:** browser suites allow the gate results directory, so failure screenshots save ([b563aae](https://github.com/glasshome/ui/commit/b563aae455bb9fa2f00c1e148d9a77ac50aaacf4))
* **test:** failure attachments go to the gate results directory, never the package ([a3d47d2](https://github.com/glasshome/ui/commit/a3d47d2bfeb8f11aff577af33bf5260520c5b400))
* **test:** the results directory is declared before the browser config reads it ([cdcf327](https://github.com/glasshome/ui/commit/cdcf32783127825ffaa81a352d05c457fcf83225))
* **ui:** page and section headers move their actions to a second line when the title would lose its room ([b258144](https://github.com/glasshome/ui/commit/b258144f15ca8d3ed5631142bacc5bfe2814a4a0))
* **ui:** page and section titles wrap to two balanced lines before they clamp ([d6c2f3d](https://github.com/glasshome/ui/commit/d6c2f3d2cd1ad3141a09239d96539e85aaa57300))

## [1.44.6](https://github.com/glasshome/ui/compare/v1.44.5...v1.44.6) (2026-11-21)


### Bug Fixes

* **bottom-sheet:** drag the body on WebKit, which ignores touch-action pan-down ([c2458be](https://github.com/glasshome/ui/commit/c2458bea8462415859b1785519ae940e6088fe6c))
* **bottom-sheet:** drag the body on WebKit, which ignores touch-action pan-down ([8116166](https://github.com/glasshome/ui/commit/8116166495c2cf4577c58cf142b0a73920e15d12))
* **bottom-sheet:** take the body's scroll with no layout read, tested in WebKit ([4a51e2e](https://github.com/glasshome/ui/commit/4a51e2e2cb13e2dc622a935798db9a048d624ee0))

## [1.44.5](https://github.com/glasshome/ui/compare/v1.44.4...v1.44.5) (2026-11-20)


### Bug Fixes

* **slider:** keep a hovered thumb centred on its value ([9bd5bb1](https://github.com/glasshome/ui/commit/9bd5bb1528c5e6453cb7b716fa3e30c81c94d902))
* **slider:** keep a hovered thumb centred on its value ([ebb2bd0](https://github.com/glasshome/ui/commit/ebb2bd0a2a5626bc155e97f0bf8f190cb1c20523))

## [1.44.4](https://github.com/glasshome/ui/compare/v1.44.3...v1.44.4) (2026-11-20)


### Bug Fixes

* **bottom-sheet:** time the slide with literals so closing restyles only the sheet ([2795ad1](https://github.com/glasshome/ui/commit/2795ad1bb8e4f96de6d850333f5355693ba265d9))
* **bottom-sheet:** time the slide with literals so closing restyles only the sheet ([ea1965c](https://github.com/glasshome/ui/commit/ea1965ce01d85f709162c7bdfad0ffd11f91f1de))

## [1.44.3](https://github.com/glasshome/ui/compare/v1.44.2...v1.44.3) (2026-11-20)


### Bug Fixes

* **dock:** draw the page dots from the slot count in the first frame ([0e48367](https://github.com/glasshome/ui/commit/0e4836711ce5f3ed230f7e1d2c655bba170eee88))
* **dock:** draw the page dots from the slot count in the first frame ([133a0dd](https://github.com/glasshome/ui/commit/133a0dd8d51ffa7bda27350572fb261808e042e5))

## [1.44.2](https://github.com/glasshome/ui/compare/v1.44.1...v1.44.2) (2026-11-20)


### Bug Fixes

* **glass:** WebKit before 17.4 transitions only plain properties ([bbb0f89](https://github.com/glasshome/ui/commit/bbb0f89da0d703b7f0493f4b6ac63cadee2795ea))
* **glass:** WebKit before 17.4 transitions only plain properties ([b6d43a7](https://github.com/glasshome/ui/commit/b6d43a7ae20f642f83ce81a8aca918bf828f125f))

## [1.44.1](https://github.com/glasshome/ui/compare/v1.44.0...v1.44.1) (2026-11-19)


### Bug Fixes

* **motion:** reduced motion starts no transition at all, as the zeroed scale does ([50c8b54](https://github.com/glasshome/ui/commit/50c8b54d0ed26fab8fba8cbb077dbe060769b079))
* **motion:** reduced motion stops every transition, a literal duration class included ([912daab](https://github.com/glasshome/ui/commit/912daab5605b6c14dd0962406104f4e5b39b516d))
* **motion:** reduced motion stops every transition, a literal duration class included ([4aa8ce1](https://github.com/glasshome/ui/commit/4aa8ce1a3932915047238f49a24ea7abe10e5e98))

## [1.44.0](https://github.com/glasshome/ui/compare/v1.43.0...v1.44.0) (2026-11-19)


### Features

* **data-table:** TableFilterSelect takes a JSX label and an icon ([d35ba33](https://github.com/glasshome/ui/commit/d35ba337a0d54c0796238e39f0340eec4323ffa8))
* **data-table:** TableFilterSelect takes a JSX label and an icon; stacked toggle items keep their height ([5b1d8d9](https://github.com/glasshome/ui/commit/5b1d8d9e83534fd5e1f52525eb10c588aa990810))


### Bug Fixes

* **bottom-sheet:** a body at its top hands a downward swipe to the drag again ([c1bec4f](https://github.com/glasshome/ui/commit/c1bec4f6cc6ae0bb5841ab03a874781ec1a9dfb4))
* **bottom-sheet:** a body at its top hands a downward swipe to the drag again ([d514cb4](https://github.com/glasshome/ui/commit/d514cb4d59e0cfbde314508cd6f2fad70774796d))
* **bottom-sheet:** a released drag settles at once under reduced motion ([f76f255](https://github.com/glasshome/ui/commit/f76f255112432181376766924110121c5acb11d0))
* **bottom-sheet:** drag arbitration reads scroll geometry, never computed overflow ([07049a2](https://github.com/glasshome/ui/commit/07049a240446883d753504960eff3f5b5329d270))
* **bottom-sheet:** drag from anywhere on the sheet, even where touchmove is passive ([28119ed](https://github.com/glasshome/ui/commit/28119ed5827496b6120632c76332ec84a3f9465a))
* **bottom-sheet:** drag from anywhere, clip content, no grey edge ([5ba6e5f](https://github.com/glasshome/ui/commit/5ba6e5fc66a102435e15b8abf8c5310f26b0b590))
* **bottom-sheet:** the sheet clips what it holds, and the drag moves in the pointermove itself ([56a4197](https://github.com/glasshome/ui/commit/56a4197dc7895b7928c81bb4fa9834da42e9acfc))
* **data-table:** TableFilterSelect tests find the trigger by its label; label is a render function, not a slot ([0a5fe08](https://github.com/glasshome/ui/commit/0a5fe08c04ef9a1b0b356113987a8b52120b776e))
* **data-table:** TableLoadMore watches its end only once the page scrolls, through one shared observer ([a70c8ba](https://github.com/glasshome/ui/commit/a70c8baf465511b636640e52e8dd8e7bed8f16f1))
* **dialog:** a modal Body observes its top only once it scrolls ([ac08199](https://github.com/glasshome/ui/commit/ac08199aa58e09a4cbb1dbd63512d3703d3963cd))
* **dialog:** a modal Body observes its top only once it scrolls ([8fd2e8b](https://github.com/glasshome/ui/commit/8fd2e8be4ad20afa77f29616dd1828303d915e39))
* **dock:** measure the room from a ResizeObserver, never a style read ([91136f9](https://github.com/glasshome/ui/commit/91136f98b8cc8558880a50f5425e5bda9ead0d3f))
* **dock:** page in the frame after the observer reports, never inside its callback ([37719b2](https://github.com/glasshome/ui/commit/37719b2c8d19c65218a9923af1c325ee831c26cf))
* **focus:** one focusin tracker per root answers where focus sits ([505aa17](https://github.com/glasshome/ui/commit/505aa173e6ceddddfaec0ed37d060e1253a9ad23))
* **toggle-group:** stacked items keep their control height ([2c99dd4](https://github.com/glasshome/ui/commit/2c99dd41f6391b0ee879735bf6cfcf6914dfc97c))


### Performance Improvements

* guest DOM calls off the scenario path, focus from one tracker ([da830b2](https://github.com/glasshome/ui/commit/da830b2ece0f1f333cfb66cde49ee689e61c7f08))
* **motion:** rows arrive with their panel; the drive stops polling per frame ([94443ac](https://github.com/glasshome/ui/commit/94443ac3fb2d5cd970d62be90e969bccdf362124))
* **motion:** rows arrive with their panel; the row stagger is gone ([acb223d](https://github.com/glasshome/ui/commit/acb223d8f3f8db296e0691f53a2af9abb1ec1ae6))
* **selection:** read the scope's frame once per flight ([e3795d9](https://github.com/glasshome/ui/commit/e3795d927b8284d89df0d8991305a9b2e7cfdb57))

## [1.43.0](https://github.com/glasshome/ui/compare/v1.42.0...v1.43.0) (2026-11-18)


### Features

* **anchored:** a placed part carries data-anchored ([9521426](https://github.com/glasshome/ui/commit/9521426b12a6610c2d9e7630ed570c66a3059eb6))
* **anchored:** overlap places a part over its anchor from the facing edge, never flipping ([f4c58f1](https://github.com/glasshome/ui/commit/f4c58f142f0b10f31dbcc70fbeb07eac697fc92d))
* **anchored:** place a part beside a box with no element ([8996889](https://github.com/glasshome/ui/commit/89968892bb50a74c5445a2bbc78194f55363055f))
* **behavior:** the blocks a popover needs: cover the anchor, focus outside, pointer blocking, focus read per root ([2c64bf0](https://github.com/glasshome/ui/commit/2c64bf0e2dd146a1efa777a849051056777378b9))
* **collection:** createTypeahead matches over texts with no items in the DOM ([ff1cc44](https://github.com/glasshome/ui/commit/ff1cc444584a087b6494cec726c6e68d501da8c5))
* **color:** own Color and parseColor, ported from @internationalized/color ([3ced1be](https://github.com/glasshome/ui/commit/3ced1be57f4eb83ce5cd2a7dbe0789549bbe437a))
* **menu:** DropdownMenu and ContextMenu on the owned menu block ([06ab1f5](https://github.com/glasshome/ui/commit/06ab1f5f67336126731f9553f71892933a2ca468))
* **menu:** owned menu block ([7283fda](https://github.com/glasshome/ui/commit/7283fdaff841e921b5cb793365c668e77ae7f615))
* **popover:** Popover, HoverCard and Term leave Kobalte ([a05396e](https://github.com/glasshome/ui/commit/a05396ee4d4ec4d383fc4569ef35077d95cb369b))
* primitives ask the page for no style, order or observer ([3aa6149](https://github.com/glasshome/ui/commit/3aa614943139e4f4db8139bb768f6d3101975af3))
* primitives ask the page for no style, order or observer ([ff372e0](https://github.com/glasshome/ui/commit/ff372e0964af898b5dbf955eb035d17a6549b6d8))
* **slider:** own Slider, ColorSlider and ColorWheel on a range block ([474de6c](https://github.com/glasshome/ui/commit/474de6ce25d5dacafca2182eb14dea7cb620fd1f))


### Bug Fixes

* **anchored:** a covering panel sits on its anchor near the viewport edge ([a811acd](https://github.com/glasshome/ui/commit/a811acd8e6a61e9df227cc34d4e6af1c1a656fff))
* **build:** relative imports in behavior and color carry .js, so node16 consumers resolve their types ([b29c2f6](https://github.com/glasshome/ui/commit/b29c2f668f66d1967fca4951ef501bd2d5cf7c84))
* **focus:** shadow-layer and clipboard read focus through activeOf ([bb896ad](https://github.com/glasshome/ui/commit/bb896ad83cf88705bdd3def53e39a3e152bc199f))
* **menu:** the build names MenuItemIndicator's props in emitted types ([784dbd9](https://github.com/glasshome/ui/commit/784dbd91bb31983c0be7cb8b8919c3bd4f0bfce0))
* selection decides after the task that moved the marker ([23ac4bc](https://github.com/glasshome/ui/commit/23ac4bc777545f366e2813e1daaa9d93ae46dc6e))
* selection decides after the task that moved the marker ([f5fd3b5](https://github.com/glasshome/ui/commit/f5fd3b5d35b32e90177cfc6a8486718427805e90))
* **selection:** the highlight never flies in from an item out of sight ([10944ea](https://github.com/glasshome/ui/commit/10944eae7c69ce3be638f4327c33935776d4fe9e))
* **select:** select and menus answer a click with no press behind it ([41fe522](https://github.com/glasshome/ui/commit/41fe5228f083015d25bdd8fdbed4c7fdf30f68ec))
* **slider:** drags and keys reach the slider family inside a closed shadow root ([51e74fa](https://github.com/glasshome/ui/commit/51e74fadcd5130898be3f19a7cd93e8e0e92019f))
* **toggle-group, collection:** balanced rows and the roving tab stop read no layout ([b268a0e](https://github.com/glasshome/ui/commit/b268a0e4bf25789efa91b4db8f6faa4bac1abc70))
* **toggle-group, collection:** balanced rows and the roving tab stop read no layout ([ead1517](https://github.com/glasshome/ui/commit/ead1517623c8fbeb71c6f798aa29b3cf8c437139))
* **toggle-group:** a group that fits one row keeps its equal columns ([9241334](https://github.com/glasshome/ui/commit/924133471cc2bd9a38de70e30e13348378747fc8))
* **toggle-group:** balanced rows change layout a frame after their observer reports ([69775fd](https://github.com/glasshome/ui/commit/69775fdaa59609aacdb70a981cf8857996d1f51d))
* **toggle-group:** balanced rows wrap on the first frame and never overflow ([7cffade](https://github.com/glasshome/ui/commit/7cffadeeb15e622979e7feef98c4e60d3be856e6))
* **ui:** an arrow key picks a card without onPick, and a radio group survives reset, read-only arrows and a null value ([a1dc740](https://github.com/glasshome/ui/commit/a1dc74063e47bcb5b38182ab346afe2dd13ea981))
* **ui:** opening an accordion item runs no motion on the items already open ([f7ec780](https://github.com/glasshome/ui/commit/f7ec78069a4fd8b564ef4af7e8336c1bd174284d))


### Performance Improvements

* **glass:** light positions computed once per material, not per surface ([#144](https://github.com/glasshome/ui/issues/144)) ([f4446c6](https://github.com/glasshome/ui/commit/f4446c636d91937ad48e28d0d623ed3336cb76ec))

## [1.42.0](https://github.com/glasshome/ui/compare/v1.41.0...v1.42.0) (2026-11-18)


### Features

* **behavior:** collections in DOM order with roving focus and typeahead ([7cc959e](https://github.com/glasshome/ui/commit/7cc959e7ef2a1f8685425ddcc697fe63e69295ee))
* **behavior:** dismiss judged by the composed path, Escape consumed in the layer ([2f43745](https://github.com/glasshome/ui/commit/2f437459966dd12f9f991f3228c6a9ddaf8ac719))
* **behavior:** focus scope and untracked focus; BottomSheet and shadow-root layers use them ([c45dd5e](https://github.com/glasshome/ui/commit/c45dd5e85d89610d3a7b6e77a53bd9a4f57d8d46))
* **behavior:** hide outside without inert or a body walker ([8023bfa](https://github.com/glasshome/ui/commit/8023bfafb97c104aefc3d65f227241971a090d73))
* **behavior:** one controllable-signal helper; BottomSheet, ResponsiveDialog and Switch use it ([16b8f13](https://github.com/glasshome/ui/commit/16b8f1363a9bc46f3726f52efbfdf44fa0dbc8da))
* **behavior:** one layer stack with the top layer; Kobalte layers, BottomSheet and Spotlight register in it ([8d8b837](https://github.com/glasshome/ui/commit/8d8b8371e83bef1bdf82209c72db470911edd5b6))
* **behavior:** one polymorphic part ([b768dbd](https://github.com/glasshome/ui/commit/b768dbde2e9fed3904938c3f02f00b7c8a0b31e1))
* **behavior:** presence ends on the element's own motion or its declared exit ([755329d](https://github.com/glasshome/ui/commit/755329d278df79b6bfda3f4e4741bbded11f986e))
* **behavior:** script placement; Tooltip leaves Kobalte ([178bef2](https://github.com/glasshome/ui/commit/178bef26927884fa349c4d32e01bb8241d4d4c91))
* **behavior:** ui owns its overlay foundations (phase 2) ([a2d84ea](https://github.com/glasshome/ui/commit/a2d84ea8f21da2b9de15f9b4a626eb2809bbac2c))
* **dev:** blocks are harness subjects; Solid 2 effect, merge and omit ([4df4c1a](https://github.com/glasshome/ui/commit/4df4c1a6e700dfa489625fb4f87e59b75bdc2402))
* **dev:** the StaleVeil reveal scenario toggles by keyboard and STALE_CONTENT is a solid export ([a1a4e8e](https://github.com/glasshome/ui/commit/a1a4e8e5cc8a3ce18f6af96e14e96574019ee407))
* **dialog:** a kept Dialog stays mounted and dormant between opens ([dce87f7](https://github.com/glasshome/ui/commit/dce87f7be94ed07ad29d1bf2e586ece8c285ce9c))
* **dialog:** a kept Dialog stays mounted and dormant between opens ([dea8d29](https://github.com/glasshome/ui/commit/dea8d29cac838578df05f75272920437b4a5f0f9))
* **dialog:** AlertDialog and Sheet on the owned modal root; Kobalte's dialog leaves ui ([19780de](https://github.com/glasshome/ui/commit/19780debd88cc4eb26907adff7a59193e881c33a))
* **dialog:** modal roots say they are modal ([5c8e41c](https://github.com/glasshome/ui/commit/5c8e41c2a93544d3fadc7cb6cbac651728fd45f2))
* **dialog:** ui owns the modal root; Dialog leaves Kobalte ([4c4bc5f](https://github.com/glasshome/ui/commit/4c4bc5f4cb6e446868e2f79fe33f8da005edcd72))
* **dialog:** ui owns the modal root; Dialog, AlertDialog and Sheet leave Kobalte ([d1c5ab2](https://github.com/glasshome/ui/commit/d1c5ab26d59abb283d93b80e30f8e7ad27438e22))
* **overlays:** scroll containment by CSS; no script writes on html or body ([1fce1a3](https://github.com/glasshome/ui/commit/1fce1a3c44dcaa9c7d70f8a11805a9e2b1d0efbb))
* **solid:** StaleVeil and STALE_CONTENT, the cue for content that is a moment old ([5c6f7ac](https://github.com/glasshome/ui/commit/5c6f7acf5dbefebad7644447918a14d071db3b83))
* **solid:** StaleVeil is a 40% veil, and STALE_CONTENT greys what it covers ([671a2ba](https://github.com/glasshome/ui/commit/671a2ba6e6202124c56c6f9e22f89c8799fab6fa))
* **solid:** StaleVeil, a once-fading dim for content that is a moment old ([a2328d9](https://github.com/glasshome/ui/commit/a2328d9ec438c0c7b45841446ca6837d23fa6e8c))
* **solid:** the StaleVeil scenarios grey the whole card, as a picture in dash is ([a0b6bec](https://github.com/glasshome/ui/commit/a0b6bec31ecb44c476518312720ee0c7db076bfc))
* **tabs, toggle-group:** leave Kobalte for the owned collection ([9d5a0b4](https://github.com/glasshome/ui/commit/9d5a0b44fed5427626fd2fa8131dd01ec4e29b88))
* **tabs, toggle-group:** leave Kobalte for the owned collection ([aca1103](https://github.com/glasshome/ui/commit/aca1103a67b5adfd2c13fac3f56ca3eac08eeb0f))


### Bug Fixes

* **behavior:** a top-layer layer falls back where the element has no popover API ([3062f0f](https://github.com/glasshome/ui/commit/3062f0ff92811862f00d78b41b7e6554297f9adb))
* **bottom-sheet:** a snap with no transform change opens at once ([ee9a85a](https://github.com/glasshome/ui/commit/ee9a85aed3101eaf725fa52509adebc9e88ecc18))
* **bottom-sheet:** the page is covered as the sheet opens ([43be125](https://github.com/glasshome/ui/commit/43be125476719e57ffab440a52da6ddc4fc3881a))
* **collection:** a removed item hands its tab stop to a present one ([e99ff4e](https://github.com/glasshome/ui/commit/e99ff4e3da72ac68186ed7530ec0beb2cbcc8073))
* **collection:** the tab stop follows items as they mount, disable or leave, and returns to the selected item when focus leaves ([184bdaf](https://github.com/glasshome/ui/commit/184bdafb5fbf3e020a7c7d7609b995a9aca0a36d))
* **dev:** preview and drive build the gallery per run; browser suite never discovers deps mid-run ([#127](https://github.com/glasshome/ui/issues/127)) ([a076786](https://github.com/glasshome/ui/commit/a0767865d5ac7e8cc65c7f865576067caa4f7337))
* **dev:** select long-list budget counts the layout-shift observer the realm now roots ([#128](https://github.com/glasshome/ui/issues/128)) ([a470fc5](https://github.com/glasshome/ui/commit/a470fc5d0ed5bc57713bb84e242336abcba4cd41))
* **dialog:** a context-menu press beside a modal leaves it open ([d6c2de5](https://github.com/glasshome/ui/commit/d6c2de577447cf53eb1b9a71c8725cbc0aed5bbc))
* **dialog:** outside and Escape handlers get Kobalte's event shape back ([7355e6a](https://github.com/glasshome/ui/commit/7355e6a49e6824f608c93f9e45d1e93229d3d620))
* **dialog:** the exit waits for the duration current when the panel closes ([487e58c](https://github.com/glasshome/ui/commit/487e58c0b5af1045b7d65287264aab3924a2d859))
* **dialog:** the scrim's pointerdown listener is its own, so modal-root imports without a document; contracts drive the exit with fake timers ([9c03515](https://github.com/glasshome/ui/commit/9c03515a48e2d332dea36de491a55882d5aa1e6f))
* **dialog:** the topmost modal takes Escape from the whole document ([22b1028](https://github.com/glasshome/ui/commit/22b10288d585d53cdf08e0e036acedac8a1c05bb))
* **dialog:** the trap lets go before onCloseAutoFocus runs, so focus moved outside stays there ([166d05a](https://github.com/glasshome/ui/commit/166d05a2290e713cd5531293a6d99e47dab9424b))
* **dismiss:** a modal whose library reads its own Escape is not claimed ([15bc758](https://github.com/glasshome/ui/commit/15bc758dd355fe99d07de9912f71a68ea3432347))
* **drive:** key scrolls land in one frame so their counts hold on any runner ([60d5021](https://github.com/glasshome/ui/commit/60d5021f13e9995b366b335b36e10eb84b30d7d8))
* **focus-scope:** focus leaving for a known target returns to the first control again ([4ef8900](https://github.com/glasshome/ui/commit/4ef890023d69c2a5dc1a5a950549beab1b9c3074))
* **focus-scope:** removing a trapped container that holds focus leaves keys reaching the page ([2de2355](https://github.com/glasshome/ui/commit/2de2355532ced51fbc0168e1b9e7c697e5373ae2))
* **focus-scope:** Tab wraps through stops beside the container, so focus never leaves the page ([151593e](https://github.com/glasshome/ui/commit/151593ede0796da8a1f3cc719296da8cc6385408))
* **focus-scope:** Tab wraps through stops beside the container, so focus never leaves the page ([135d835](https://github.com/glasshome/ui/commit/135d835f3f85d00c07820a779f815c552189bd6c))
* **focus:** hold the scope across an unchanged activation without reordering effects ([d004213](https://github.com/glasshome/ui/commit/d004213f2a10214984689be292e23cbd6e392ac2))
* **focus:** the scope acts only on a real activation change and a same-tick handoff skips the first trigger ([8608b58](https://github.com/glasshome/ui/commit/8608b588aba3c85ad306bead94cb21c99c0e1777))
* **hide-outside:** a modal keeps the layers above it in the tree, even when both open in one tick ([8b2abdf](https://github.com/glasshome/ui/commit/8b2abdfe04c320f6fd7b23cf1a5943047ccc1580))
* **hide-outside:** keep layers marked data-kb-top-layer in the tree ([21bca10](https://github.com/glasshome/ui/commit/21bca10e90b59fad0f632a62eed525be6e08dde3))
* **hover-card:** the layer follows the card's open state and leaves the stack when it closes ([245af8a](https://github.com/glasshome/ui/commit/245af8a9d200a07a7c0b9bf6d56bd592b65a5212))
* **overlays:** Escape reaches a tooltip through the dismiss block; a modal that stays open still consumes it ([28716b6](https://github.com/glasshome/ui/commit/28716b6a4546caac877d54a7616a6dddd2074278))
* **spotlight:** a tour without onSkip claims no Escape ([42f2d27](https://github.com/glasshome/ui/commit/42f2d2776a51bd7f0fbff2e32ecf622a337ed260))
* **tooltip:** Portal renders in place, Kobalte's removed props return as deprecated and ignored, and the tooltip closes when its trigger leaves ([80e24d0](https://github.com/glasshome/ui/commit/80e24d0bbe35e8c59213ae1dd213f67203751a41))


### Performance Improvements

* **anchored:** read the floating size and anchor box before writing placement styles ([f7ea3f5](https://github.com/glasshome/ui/commit/f7ea3f53c0e85511021220362b191a712f4abbf5))
* **overlays:** an open modal pauses the ambient loops under it ([2477b07](https://github.com/glasshome/ui/commit/2477b07fe6b8280f52490e3f56dba9a61a5d2090))


### Reverts

* anchored reads the floating size after the position styles it depends on ([5a11cf2](https://github.com/glasshome/ui/commit/5a11cf2d960129a212f31e322561b853c0cd1fa9))

## [1.41.0](https://github.com/glasshome/ui/compare/v1.40.0...v1.41.0) (2026-11-16)


### Features

* **solid:** modal Head and ConfirmDialog ([#115](https://github.com/glasshome/ui/issues/115)) ([318b5a8](https://github.com/glasshome/ui/commit/318b5a843d20e075c177cc6da5884c7e21829d0b))
* **solid:** TabsTrigger inline sets the glyph beside the word ([#120](https://github.com/glasshome/ui/issues/120)) ([a1d495f](https://github.com/glasshome/ui/commit/a1d495fa5ec4287db79f30f987f7553fa92126ba))


### Bug Fixes

* **styles:** a covered page pauses ambient loops without restyling the document ([#116](https://github.com/glasshome/ui/issues/116)) ([504dd46](https://github.com/glasshome/ui/commit/504dd46fe8ddf25ff146b96f0f26234750a740da))


### Performance Improvements

* **icon:** parse each icon body once and clone it per instance ([#122](https://github.com/glasshome/ui/issues/122)) ([3a41953](https://github.com/glasshome/ui/commit/3a41953c37e419820834b3ae3ea2df80e7dccf09))
* **overlays:** modal scrim only dims on touch screens ([#125](https://github.com/glasshome/ui/issues/125)) ([10c7063](https://github.com/glasshome/ui/commit/10c7063267bc3986f6ddf48386fe6aecf438aec4))

## [1.40.0](https://github.com/glasshome/ui/compare/v1.39.0...v1.40.0) (2026-11-15)


### Features

* **dev:** component harness for owned primitives ([#114](https://github.com/glasshome/ui/issues/114)) ([d4d30f1](https://github.com/glasshome/ui/commit/d4d30f1417a626620238fc8ff8fa9ca509ce55a7))
* **dock:** a companion beside the dock, a lead inside it, and side docks that page without widening ([#111](https://github.com/glasshome/ui/issues/111)) ([701a537](https://github.com/glasshome/ui/commit/701a53739d1e0d7ae7bd32ce5b603da0d1374693))
* **solid:** Term explains a word in place ([#113](https://github.com/glasshome/ui/issues/113)) ([a284827](https://github.com/glasshome/ui/commit/a284827af5dc3f2a389468077e5b83d8089f2a92))

## [1.39.0](https://github.com/glasshome/ui/compare/v1.38.0...v1.39.0) (2026-11-07)


### Features

* **ui:** Switch and Input take busy, keeping focus while their own work runs ([#110](https://github.com/glasshome/ui/issues/110)) ([92c2667](https://github.com/glasshome/ui/commit/92c26678be1fa9c060fe1d297da33996635029c1))


### Bug Fixes

* **dock:** remove badge is a neutral chip with a destructive minus ([441d95e](https://github.com/glasshome/ui/commit/441d95e4d9be18fda8f0111d3c01029f9c88f8ee))

## [1.38.0](https://github.com/glasshome/ui/compare/v1.37.2...v1.38.0) (2026-11-06)


### Features

* **button:** busy keeps focus while a press's work runs; image picker's Upload uses it ([93c960d](https://github.com/glasshome/ui/commit/93c960d0f713adf04ae706dc93975186bc8f72b1))
* **ui:** OptionCard and the dialog action buttons take busy, keeping focus while a press's work runs ([df0ba58](https://github.com/glasshome/ui/commit/df0ba583e6f2c7bda1422997a5af7fb920cfdf15))


### Bug Fixes

* **button:** busy adds one spread only while busy, so a Button costs sealed widgets no extra listener or reactive prop ([56d0904](https://github.com/glasshome/ui/commit/56d0904be4bf2b5b5cadd0bc22a87114502996c8))
* **data-table:** the load-more button is busy while loading, so it keeps focus ([2d1beb9](https://github.com/glasshome/ui/commit/2d1beb96e497bf3dd224d1d594c4b4da2fa74281))
* **image-picker:** Upload keeps focus as busy, so it needs no hand-off to the panel and back ([5fb8d41](https://github.com/glasshome/ui/commit/5fb8d41de4f627ee6b5056172f5a57baee26b27a))
* **ui:** a select or popover opened inside a modal is no longer aria-hidden under the focus in it ([4ec507d](https://github.com/glasshome/ui/commit/4ec507d1503d83ef2d5bc3aecf58465c745c08f5))
* **ui:** ui owns its Kobalte patch, so the published bundle keeps a menu from hiding the page before its content exists ([e05a33b](https://github.com/glasshome/ui/commit/e05a33b5094561a425e67926550cf6f67ec5356e))

## [1.37.2](https://github.com/glasshome/ui/compare/v1.37.1...v1.37.2) (2026-11-06)


### Bug Fixes

* **image-picker:** the gallery keeps focus while an upload it started runs ([#104](https://github.com/glasshome/ui/issues/104)) ([f4db063](https://github.com/glasshome/ui/commit/f4db063b079406d9c4fcb8b3b713eacdbfd60fb2))

## [1.37.1](https://github.com/glasshome/ui/compare/v1.37.0...v1.37.1) (2026-11-06)


### Bug Fixes

* **picker-trigger:** a field picker gives focus back to its trigger when its panel closes ([#102](https://github.com/glasshome/ui/issues/102)) ([c96b634](https://github.com/glasshome/ui/commit/c96b634ab370c28029ed33d2e09bfcbcc9528d30))

## [1.37.0](https://github.com/glasshome/ui/compare/v1.36.0...v1.37.0) (2026-11-06)


### Features

* **dock:** edit chrome with remove badge, add slot and drag reorder ([37830d1](https://github.com/glasshome/ui/commit/37830d1f711c90ef1c8b4f19645ebcee6b457065))
* **dock:** left and right placement with vertical paging and an arrival glow ([7df39c7](https://github.com/glasshome/ui/commit/7df39c7106a9e80c20095179f0b974dc434be04b))
* **hold:** createHold is the one hold door and spends its release ([#101](https://github.com/glasshome/ui/issues/101)) ([ae2854b](https://github.com/glasshome/ui/commit/ae2854bf50e51b9685deb9c2ad1de5b5c3a40c69))
* **ui:** a small dashboard picture fills its icon tiles with the glyph and leaves the names out ([92c08dd](https://github.com/glasshome/ui/commit/92c08dd5e5c8974eec1de836f798773e8c6a7171))
* **ui:** FaceToggleGroup, people and screens as faces to turn on and off ([ea47660](https://github.com/glasshome/ui/commit/ea4766056b0468b815143fa2cef89f2b75d3180e))
* **ui:** PreviewTile takes a film shape, a 16 by 9 face for strips that must stay short ([ca8bc61](https://github.com/glasshome/ui/commit/ca8bc61a5114a3909dd26159aab77ff795e60f1c))
* **ui:** PreviewTileAction can draw a picture on a solid face ([37f1e82](https://github.com/glasshome/ui/commit/37f1e82e28c4936933b222c2c3f13849dda9fb62))
* **ui:** PreviewTileGroup scrolls sideways on a phone, PreviewTile can be dashed, PreviewTileAction opens a larger set ([65dc3c9](https://github.com/glasshome/ui/commit/65dc3c905d6e3ee05f23fb0a49eac7cc100e6fb6))
* **ui:** SlotButton and IconPicker variant slot in the dock's own slot shape, GlyphTileGroup for a short row of places ([4e57a4b](https://github.com/glasshome/ui/commit/4e57a4b36d2c06e3f3e0f5ba6f2ee42c685eb32b))
* **ui:** the dock's slot, face and layout parts, scrolling preview tiles, a film shape ([01de523](https://github.com/glasshome/ui/commit/01de523c55ebda6042fbf0cb889ef4d1b0c7f170))


### Bug Fixes

* **dock:** the first tap after a drag reaches the item instead of being swallowed ([e5cff3d](https://github.com/glasshome/ui/commit/e5cff3da34cb03c6540432578703cefbfc61cce7))
* **dock:** the remove badge's tap area grows outward only, so a tap on an item's middle opens the item ([83ffc6e](https://github.com/glasshome/ui/commit/83ffc6e2fab7099ac9a571e43e2b587c4bb550eb))
* **ui:** a picked room tile is tinted with an inset ring and its badge sits inside, a face that is on shows a check ([9e5ef6a](https://github.com/glasshome/ui/commit/9e5ef6a7307cb2348c1c410e84357583a57c6b2d))
* **ui:** a room tile is wide enough for Dining Room and Guest Room ([ef194c8](https://github.com/glasshome/ui/commit/ef194c84d5b464c47328432c73472001bc291a83))
* **ui:** a scrolling PreviewTileGroup holds its hidden radio inputs, so a sheet around it never scrolls sideways ([3e498ad](https://github.com/glasshome/ui/commit/3e498adda998281e13ca44a667027fdafcf9f1cf))
* **ui:** a scrolling PreviewTileGroup keeps its picked tile in view through the shared scroll track, so the page never moves ([ef034e7](https://github.com/glasshome/ui/commit/ef034e7f1be2254b1fe34381edc1a55e9fc84e1f))

## [1.36.0](https://github.com/glasshome/ui/compare/v1.35.4...v1.36.0) (2026-11-05)


### Features

* **image-picker:** a store can withhold deletion, and the gallery opens with focus on itself ([9a5f918](https://github.com/glasshome/ui/commit/9a5f91818683ec339584eb29403dd9e3887f5566))
* **image-picker:** own photos in sealed widgets ([70ee27b](https://github.com/glasshome/ui/commit/70ee27b600b52c8348101783c4c7a58e0d513308))
* **image-picker:** resolve media urls without a store, read a store accessor, and say when uploading is unavailable ([70bb623](https://github.com/glasshome/ui/commit/70bb6237db46809763c5df6742b46cf0a24cf58e))


### Bug Fixes

* **image-picker:** a gallery tile keeps its focus across reloads, a tree can scope its own url source, and an empty url shows no image ([70c5e34](https://github.com/glasshome/ui/commit/70c5e34a17cc0bd5bdbba2746e79ba85690dac2a))
* **toggle-group:** a group that runs out of width wraps into balanced rows ([f8bb770](https://github.com/glasshome/ui/commit/f8bb77067a5e5b9a86c83bf96513eaa392651db2))
* **toggle-group:** a group that runs out of width wraps into balanced rows ([4ba0eca](https://github.com/glasshome/ui/commit/4ba0eca147e8da4185e77b646f56f88b050a707e))

## [1.35.4](https://github.com/glasshome/ui/compare/v1.35.3...v1.35.4) (2026-11-01)


### Bug Fixes

* **glass:** .glass-halo draws the lift shadow with the glow, so a host that clips the surface can draw both beside it ([d58c969](https://github.com/glasshome/ui/commit/d58c969f6bb78c80e578d5df06b8df3b81b42820))
* **preview-tile:** the face is hidden from assistive tech, so a tile is named by its label alone ([0c7d06d](https://github.com/glasshome/ui/commit/0c7d06dc279127a1da3d17db64a48f5a7bc501a3))

## [1.35.3](https://github.com/glasshome/ui/compare/v1.35.2...v1.35.3) (2026-10-23)


### Miscellaneous Chores

* release 1.35.3 ([0ba2240](https://github.com/glasshome/ui/commit/0ba22403cec54e45568b8f5857eeb7d81de55a66))

## [1.35.2](https://github.com/glasshome/ui/compare/v1.35.1...v1.35.2) (2026-10-23)


### Tests

* **gallery:** the coverage check runs once, as check:gallery, outside the unit-test pool ([4e5bc66](https://github.com/glasshome/ui/commit/4e5bc66983fa870499e8080b9609ee27710b628e))

## [1.35.1](https://github.com/glasshome/ui/compare/v1.35.0...v1.35.1) (2026-10-20)


### Bug Fixes

* **picker-search:** keep focus in the input after clear ([8cbbc63](https://github.com/glasshome/ui/commit/8cbbc63d99e3020f1850f99be01b8c7d7a2bd8fb))
* **picker-search:** keep focus in the input after clear ([27fd653](https://github.com/glasshome/ui/commit/27fd653c12e9c8d4dae357a5fb4969fc7b049710))

## [1.35.0](https://github.com/glasshome/ui/compare/v1.34.2...v1.35.0) (2026-10-20)


### Features

* **ui:** ListRow wrap lets a row show its whole sentence ([d9c1cfb](https://github.com/glasshome/ui/commit/d9c1cfb9793511e5045a9e537af70504751411a8))


### Bug Fixes

* **icon:** an icon re-read with the same name keeps its svg under Trusted Types ([c4d3a41](https://github.com/glasshome/ui/commit/c4d3a41327f95694df5d22cce31c889736611dc5))
* icons keep their svg under Trusted Types; no blur turns backdrop filters off in Chromium ([8e01916](https://github.com/glasshome/ui/commit/8e019163d283aa1a35ba8a04d647e281d0424fdc))
* **theme:** no blur turns backdrop filters off in Chromium too ([2b2fefe](https://github.com/glasshome/ui/commit/2b2fefee1addba7a42765fd9f7b87d3b4f3bb56c))
* **ui:** a child AlertTitle keeps its tone again ([f712309](https://github.com/glasshome/ui/commit/f7123091983a7e1e6ac0f182486de174a9ef1e27))
* **ui:** Checkbox, RadioGroupItem, FieldError and WidgetCard build their slots once ([ce329e7](https://github.com/glasshome/ui/commit/ce329e7269b7a6dcca9422bfcb6cb34cc10e5549))
* **ui:** slot props build once, so SSR-hydrated islands stop throwing ([6393843](https://github.com/glasshome/ui/commit/6393843658033cde2ae12fc2c7e1f0bb9dc7f3ba))
* **ui:** slots build once so SSR-hydrated islands stop throwing; ListRow wrap ([4003cc2](https://github.com/glasshome/ui/commit/4003cc2f4b52f0d51ac3692de247c319dcecabf8))

## [1.34.2](https://github.com/glasshome/ui/compare/v1.34.1...v1.34.2) (2026-10-20)


### Bug Fixes

* **shadow-layer:** a press inside the layer's own shadow root never reaches the consumer's onInteractOutside ([ed76b72](https://github.com/glasshome/ui/commit/ed76b729e5f25f763c7548453c5833a3171e3824))

## [1.34.1](https://github.com/glasshome/ui/compare/v1.34.0...v1.34.1) (2026-10-19)


### Bug Fixes

* **ui:** old engines fall back to the theme's contrast-picked foreground ([2d70b6a](https://github.com/glasshome/ui/commit/2d70b6a3fea8699ed04379f7c3b9a453a7978058))
* **ui:** old WebKit paints again; relative colors that calc() a channel sit behind color-calc ([48e2007](https://github.com/glasshome/ui/commit/48e20074d984d7a32bb56892d0f9e503e94c55b5))
* **ui:** old WebKit paints again; relative colors that calc() a channel sit behind the color-calc variant ([85ac552](https://github.com/glasshome/ui/commit/85ac55227fe5811eaa8c77c9a9385a402b9e9779))

## [1.34.0](https://github.com/glasshome/ui/compare/v1.33.2...v1.34.0) (2026-10-18)


### Features

* **ui:** overlays portal where the host says and work inside closed shadow roots ([fd132a5](https://github.com/glasshome/ui/commit/fd132a5fef1a4a47a971a42a2e83316ce5cdb0c3))
* **ui:** overlays work inside closed shadow roots ([816bfb4](https://github.com/glasshome/ui/commit/816bfb42795950b3fa8498402ea294097af22d83))


### Bug Fixes

* **ui:** a submenu in a shadow root stays open while focus moves inside it ([946ba6c](https://github.com/glasshome/ui/commit/946ba6c819ce2600568a7810def4aa02ce18319b))
* **ui:** focus stays inside a dialog rendered in a shadow root ([2f36b0d](https://github.com/glasshome/ui/commit/2f36b0d20186938372f442a521769dcccf3cd1d1))
* **ui:** shadow-root layers judge presses by the composed path and stack like Kobalte's ([73960df](https://github.com/glasshome/ui/commit/73960df0ed9a36c19e306174ab76148242f92960))
* **ui:** shadow-root layers per root, menu trees, trigger presses and kept focus ([a138346](https://github.com/glasshome/ui/commit/a1383465a7ed8e49ebf929683082b102d6276ca3))

## [1.33.2](https://github.com/glasshome/ui/compare/v1.33.1...v1.33.2) (2026-10-14)


### Miscellaneous Chores

* release 1.33.2 ([bb1c546](https://github.com/glasshome/ui/commit/bb1c546376ab0d34fb2778476579065c71c3f883))

## [1.33.1](https://github.com/glasshome/ui/compare/v1.33.0...v1.33.1) (2026-10-11)


### Bug Fixes

* **selection:** gap tests advance fake time through the shared door ([a69794f](https://github.com/glasshome/ui/commit/a69794f8a2d0abe5340046f0a1c4b2e3c9edf5dd))

## [1.33.0](https://github.com/glasshome/ui/compare/v1.32.0...v1.33.0) (2026-10-11)


### Features

* **testing:** deny unstubbed fetch in DOM tests ([30be630](https://github.com/glasshome/ui/commit/30be630f74d9fd76efeb0a49cb44d0a8becdadac))
* **testing:** one fake-time door and settled animations for DOM tests ([72a1ecd](https://github.com/glasshome/ui/commit/72a1ecd9aecc4eec49d47c7a0b675c48b2d088bc))
* **testing:** useSystemTime pins Date without faking timers ([ae06666](https://github.com/glasshome/ui/commit/ae066663c9d3f2f84da4363916b14c7ce481f364))


### Bug Fixes

* **testing:** useFakeTime restores real timers per test, also when the module graph is shared across files ([5d87e50](https://github.com/glasshome/ui/commit/5d87e5042862bf1b10a85e6ffeb7071005057e35))

## [1.32.0](https://github.com/glasshome/ui/compare/v1.31.1...v1.32.0) (2026-10-11)


### Features

* **selection:** the highlight rests inside the active item and flies once per change ([#77](https://github.com/glasshome/ui/issues/77)) ([223745f](https://github.com/glasshome/ui/commit/223745f409a759548012c2d235fe063c54c57b92))

## [1.31.1](https://github.com/glasshome/ui/compare/v1.31.0...v1.31.1) (2026-10-11)


### Bug Fixes

* **sliding-indicator:** ignore style-only mutations, and write nothing when the place is unchanged ([#75](https://github.com/glasshome/ui/issues/75)) ([f8798f4](https://github.com/glasshome/ui/commit/f8798f496ff7d52be0d8fd6d8f2ece9c69bb1cd6))

## [1.31.0](https://github.com/glasshome/ui/compare/v1.30.0...v1.31.0) (2026-10-10)


### Features

* SourceMarks, a marks slot on PreviewTile, and picked rings that survive a scroll edge ([#73](https://github.com/glasshome/ui/issues/73)) ([4865e88](https://github.com/glasshome/ui/commit/4865e88e276b27fb1de5ff7e4dfb3d4172ed5976))

## [1.30.0](https://github.com/glasshome/ui/compare/v1.29.1...v1.30.0) (2026-10-10)


### Features

* copyText, copyImage and useCopyText, one clipboard door ([#71](https://github.com/glasshome/ui/issues/71)) ([ff8e958](https://github.com/glasshome/ui/commit/ff8e958a2cbb1705c5534f963bfb059c0466e620))

## [1.29.1](https://github.com/glasshome/ui/compare/v1.29.0...v1.29.1) (2026-10-08)


### Bug Fixes

* **dialog:** body subtracts the scrollbar gutter the platform actually reserves ([70ac678](https://github.com/glasshome/ui/commit/70ac6789f645291c4b98226f7d5dc8630f28b3da))

## [1.29.0](https://github.com/glasshome/ui/compare/v1.28.0...v1.29.0) (2026-10-07)


### Features

* **table:** createTableWindow and TableLoadMore draw a long table a page at a time ([e3c15a0](https://github.com/glasshome/ui/commit/e3c15a04738f0e9e7b38daaa3ac0ba044b5d908c))

## [1.28.0](https://github.com/glasshome/ui/compare/v1.27.0...v1.28.0) (2026-10-07)


### Features

* **hold:** spendLongPress keeps the browser's long press off what a hold opened ([0556343](https://github.com/glasshome/ui/commit/0556343c073710c2b637504811f7278130c55026))

## [1.27.0](https://github.com/glasshome/ui/compare/v1.26.2...v1.27.0) (2026-10-05)


### Features

* **icon:** icon search comes from the host's provideIcons source ([#65](https://github.com/glasshome/ui/issues/65)) ([080d403](https://github.com/glasshome/ui/commit/080d4038e42fe343cd6c43bd5c20ee22ece4dd4b))

## [1.26.2](https://github.com/glasshome/ui/compare/v1.26.1...v1.26.2) (2026-10-05)


### Bug Fixes

* **glass:** vibrancy saturation compiles under Tailwind ([#64](https://github.com/glasshome/ui/issues/64)) ([4c59a2d](https://github.com/glasshome/ui/commit/4c59a2dcb372e843293b654692181196a3b1e039))
* **toggle-group:** keep the pressed item in view and fade a clipped edge ([#62](https://github.com/glasshome/ui/issues/62)) ([2e0eef0](https://github.com/glasshome/ui/commit/2e0eef09a9659bd8e0ce1b27f9fae6682a8d7033))

## [1.26.1](https://github.com/glasshome/ui/compare/v1.26.0...v1.26.1) (2026-10-05)


### Bug Fixes

* **table:** a sort header sits at the start of its column unless aligned to the end ([#60](https://github.com/glasshome/ui/issues/60)) ([d8e6587](https://github.com/glasshome/ui/commit/d8e6587886173e80349e30fcd72367a723c920eb))

## [1.26.0](https://github.com/glasshome/ui/compare/v1.25.0...v1.26.0) (2026-10-04)


### Features

* **glass:** .glass-halo, a surface's outer glow as its own layer ([#58](https://github.com/glasshome/ui/issues/58)) ([e4810d4](https://github.com/glasshome/ui/commit/e4810d4862bca3b148b582128a21aaf5d372b472))

## [1.25.0](https://github.com/glasshome/ui/compare/v1.24.0...v1.25.0) (2026-10-04)


### Features

* **material:** --material-* is what widgets read; plumbing is --_material-* ([b73d4e1](https://github.com/glasshome/ui/commit/b73d4e1f91706bf2795d04af5f4f7b67ee4099af))
* **material:** controls follow the material ([f00b967](https://github.com/glasshome/ui/commit/f00b967fcf5dcf5f882166cd673c62beba658ba9))
* **material:** Frosted gets a fine frost grain; Paper becomes matte stock with fibre ([097722b](https://github.com/glasshome/ui/commit/097722b1b7fbfa4444daea33077cba0caff82a96))
* **material:** Glass and Frosted are two presets; Neon is softer ([e06c614](https://github.com/glasshome/ui/commit/e06c6141afe2c9d54a78d6097b17a53a3ce1f18f))
* **material:** tabs and toggles follow the accent; a material carries its own accent in any scope ([7c73120](https://github.com/glasshome/ui/commit/7c73120bf7efadd0936c3c2ee2ae4f453b6f56ba))
* **material:** typed material terms and one recipe that reads them ([a4eb20e](https://github.com/glasshome/ui/commit/a4eb20e96026125206eaa129c1d83f00d23f2166))
* **material:** typed material terms, controls that follow the material, the --material-* variables ([e38f9d4](https://github.com/glasshome/ui/commit/e38f9d408d832686eab707f9c2d5ac4f99ee8d75))
* **material:** what widgets read is --surface-*; --material-* stays the formula's own ([85339e7](https://github.com/glasshome/ui/commit/85339e797280d933d3b05e20dc06d47bd3a24814))
* **ui:** export CONTROL_ON, the lit-control recipe ([d10cd26](https://github.com/glasshome/ui/commit/d10cd26d0f5c22efb497daa029caea6210b11c9d))


### Bug Fixes

* **material:** an inked control's line sits under its knob ([b6e1031](https://github.com/glasshome/ui/commit/b6e1031fc1c5bec4e3fd7f92e2a49c2f06c23335))
* **material:** grain belongs to cards, not every glass surface; gallery reads the material for the page's mode ([b4a7a78](https://github.com/glasshome/ui/commit/b4a7a784db6a374137d2abe711a0fc1ee10abcbb))
* **material:** Paper is clean matte stock; the paper grain and grain style are gone ([55e6da8](https://github.com/glasshome/ui/commit/55e6da8592bb1b39624edec04e9f63e169938be3))

## [1.24.0](https://github.com/glasshome/ui/compare/v1.23.0...v1.24.0) (2026-10-04)


### Features

* one hold length, HOLD_MS and HOLD_GRACE_MS, with --duration-hold for the fill ([198c9f4](https://github.com/glasshome/ui/commit/198c9f46638470550bf09ab73f56ab0d3735e198))
* one hold length, HOLD_MS and HOLD_GRACE_MS, with --duration-hold for the fill ([85f6e72](https://github.com/glasshome/ui/commit/85f6e72c073c40c653cf820eebd7dbe607dcc11c))


### Bug Fixes

* **dialog:** an anchored panel centres on its anchor and keeps its full height near the screen edge ([2a41665](https://github.com/glasshome/ui/commit/2a416654209cbf38ab020511da2245616355d784))
* **theme:** morph opens in 300ms ([3fd9f16](https://github.com/glasshome/ui/commit/3fd9f1677c4727cabff3e23b2abe32cf0c6dabd4))

## [1.23.0](https://github.com/glasshome/ui/compare/v1.22.1...v1.23.0) (2026-10-04)


### Features

* **alert:** size sm for a one-line note; sheets inset 16px and sit close under the handle ([2678140](https://github.com/glasshome/ui/commit/2678140bd311aefbfe073f69457f6a0a5b4270be))
* **preview-tile:** captions sit on the left edge, name over meta, and truncate ([6aface4](https://github.com/glasshome/ui/commit/6aface4b7867e73a26bc544753d84d8dc56d4a68))
* scrolling toggle rows, left-aligned preview tiles, small alerts, tighter sheets ([f969775](https://github.com/glasshome/ui/commit/f9697754323dea15c509529d670be358eab6ae65))
* **toggle-group:** scroll mode keeps one row that scrolls sideways instead of wrapping ([93c4c4c](https://github.com/glasshome/ui/commit/93c4c4c96c7664430875333ca28385b842442a5e))


### Bug Fixes

* **alert:** small alert styling lives in globals.css, not an arbitrary variant ([c170da3](https://github.com/glasshome/ui/commit/c170da31807bd723bf4028b5d81a3d784249858b))

## [1.22.1](https://github.com/glasshome/ui/compare/v1.22.0...v1.22.1) (2026-10-03)


### Bug Fixes

* **button:** hover on xl buttons rises and lifts ([f1a6976](https://github.com/glasshome/ui/commit/f1a6976c222487c2f8f7696273f74d1d8617978f))
* **button:** hover on xl buttons rises and lifts, and the dark tinted wash steps up ([80f1c46](https://github.com/glasshome/ui/commit/80f1c46cdba627624a7334ca7389dd89f2e34944))

## [1.22.0](https://github.com/glasshome/ui/compare/v1.21.2...v1.22.0) (2026-09-28)


### Features

* **toast:** deprecate toast.loading in favor of toast.promise ([5541e2b](https://github.com/glasshome/ui/commit/5541e2b0bc6da3f865447968e408330b50325ea3))

## [1.21.2](https://github.com/glasshome/ui/compare/v1.21.1...v1.21.2) (2026-09-28)


### Bug Fixes

* **bottom-sheet:** the focus trap untracks the focus handlers it fires ([50fe6be](https://github.com/glasshome/ui/commit/50fe6be62eea4c5088e99212d3955f57d85b0006))
* **dock:** measure pages before the first paint, not 100 ms after it ([9335a62](https://github.com/glasshome/ui/commit/9335a6201a212217a0a7ee6da20ba376acdacff2))
* **icon:** an icon looked up while its batch is out is not requested again ([89b4be4](https://github.com/glasshome/ui/commit/89b4be4beb60efb849acf5906161fd2375aa1337))
* **sliding-indicator:** only a new active item slides; re-measures land at once ([b444530](https://github.com/glasshome/ui/commit/b4445304d8a9e06ad52af0ca5cfed31767ae2072))


### Performance Improvements

* **icon:** a batch landing redraws only the icons it answered ([3e206e1](https://github.com/glasshome/ui/commit/3e206e12682c6b178c382783bff9cd453a697878))
* **is-mobile:** one width reading and one listener per breakpoint for the page ([b7f762a](https://github.com/glasshome/ui/commit/b7f762aed88fc4e3d3ac12fe3f8bdbc937eba43b))

## [1.21.1](https://github.com/glasshome/ui/compare/v1.21.0...v1.21.1) (2026-09-27)


### Bug Fixes

* **schema-form:** render non-primitive values as empty text instead of [object Object] ([43e4944](https://github.com/glasshome/ui/commit/43e4944a6ccab0def0c26627dc0fc849e0c047d8))

## [1.21.0](https://github.com/glasshome/ui/compare/v1.20.0...v1.21.0) (2026-09-27)


### Features

* **presets:** Midnight Glass softens its background with a light blur ([b981dd9](https://github.com/glasshome/ui/commit/b981dd9be45785ed732318bb21081bd094e43b0a))


### Bug Fixes

* **toggle-group:** wrap with plain CSS so the selected segment stops jittering ([5e5d2c1](https://github.com/glasshome/ui/commit/5e5d2c1399777cc8a604e3dc5c3a87410d977d9c))

## [1.20.0](https://github.com/glasshome/ui/compare/v1.19.0...v1.20.0) (2026-09-27)


### Features

* **color-disc:** ColorDisc and TemperatureBar pick a colour with one tap on a pin, or one drag ([71a260a](https://github.com/glasshome/ui/commit/71a260a992dcca4358dbbd7824964f2fa7810639))
* **color-wheel:** an optional inner ring sets saturation, so hue and saturation are one control ([89818cb](https://github.com/glasshome/ui/commit/89818cb1585cefdea8ef4a97c21d613b50bb922e))
* dashboard preview and a meta line on preview tiles ([8a74762](https://github.com/glasshome/ui/commit/8a747622928422164f96b4426a13b79db9e96f18))
* dashboard preview and a meta line on preview tiles ([733258b](https://github.com/glasshome/ui/commit/733258b3dcd09e7e70a81d6c2157db879c722d0c))
* **dialog:** an anchored dialog grows out of the element that opened it ([ce64333](https://github.com/glasshome/ui/commit/ce643333e9ec97102e11d0accaf4c37062f3b059))
* **dialog:** anchor opens a dialog beside the element that opened it ([8609bd7](https://github.com/glasshome/ui/commit/8609bd7fd5dd0901426dd6fc3f50c713c179fbdb))
* **material:** buttons and toggles wear clear glass ([cbc6373](https://github.com/glasshome/ui/commit/cbc637322beee2a23a26e2671fbc970ca6f93d40))
* **page-header:** display title, icon well, no glow ([1f343fd](https://github.com/glasshome/ui/commit/1f343fd1d50c73b5921782e8f05457a48176eeeb))
* **page-header:** display title, icon well, no glow ([07cc995](https://github.com/glasshome/ui/commit/07cc995d802799005c54d4b4cc268981c55bbf8f))
* **schema-form:** choices with icons render as icon cards, and the image picker offers a widget's built-in pictures ([44775dd](https://github.com/glasshome/ui/commit/44775dd09da3f06e2b342e5e8b73a1a028132632))
* **toggle-group:** a tone for the selected segment's glass ([7576559](https://github.com/glasshome/ui/commit/757655948bb09d18063fb938140bfba825fb3e74))
* **toggle-group:** items that run out of width wrap onto rows, and the sliding indicator follows the active item's row ([739781a](https://github.com/glasshome/ui/commit/739781abcf0a2fe3f3f6551d259578c6218d74a3))


### Bug Fixes

* **bottom-sheet:** the content keeps the caller's style beside its own ([199916d](https://github.com/glasshome/ui/commit/199916d15b49098484f82cfdac20d1ec10056dc8))
* **button:** link text meets contrast in dark mode ([b69a8c4](https://github.com/glasshome/ui/commit/b69a8c44af5a8db9a22546260095fd961e97c7e7))
* **button:** link text meets contrast in dark mode ([d751f80](https://github.com/glasshome/ui/commit/d751f80325a7b3ecaa26d39c55989ef794593585))
* **color-disc:** a disc without a value shows white ([733ffef](https://github.com/glasshome/ui/commit/733ffef9b5d0312426fa3224f625b9756e301c3d))
* **dialog:** an anchored panel follows the window, lets go of its clip, and a colour drag ends on cancel ([bff80ba](https://github.com/glasshome/ui/commit/bff80ba8cc91268760371dd249739f5176ccb007))
* **gallery:** the dashboard preview specimen has nothing to try ([a88aa24](https://github.com/glasshome/ui/commit/a88aa242a5c50fff9679521eee6ac9aad3fb64bf))

## [1.19.0](https://github.com/glasshome/ui/compare/v1.18.0...v1.19.0) (2026-09-25)


### Features

* **button:** filled variants carry their tone with full-contrast text ([34f8ec1](https://github.com/glasshome/ui/commit/34f8ec11a6363d4cee632f28010ec4b4de648d18))
* **button:** xl pill size with a ButtonWell icon part ([a21212f](https://github.com/glasshome/ui/commit/a21212f00bd9d20c74d09ae1523edd696b5f409d))
* **dock:** a drag can land on a dock item ([d2b3ba1](https://github.com/glasshome/ui/commit/d2b3ba1318783305ee1e0d9cc6784046558fd727))
* **dock:** a drag can land on a dock item ([ee5195c](https://github.com/glasshome/ui/commit/ee5195ceb8caaeb929d29860ff68de13451d9e3a))
* **glass:** Neon replaces Glow; edges and bloom take the surface's own hue; Paper and Poster retuned ([9fe9346](https://github.com/glasshome/ui/commit/9fe9346690bbfd04176f5cebd24aa9166f16314b))
* **glass:** Poster and Glow; four inert preset terms (edge width, edge ink, cast, glow) ([2602346](https://github.com/glasshome/ui/commit/26023468675ca7c0965c9c68db5caa6688587171))
* **glass:** the material tier; four inheriting properties every surface multiplies in ([d0e906f](https://github.com/glasshome/ui/commit/d0e906fbe0de5bac51ffbbbdfd92f0bea983d3b1))
* **hero-action,section-icon:** carry the tone on the surface ([ca18e6d](https://github.com/glasshome/ui/commit/ca18e6d1917cb9d97ba4bf166e86ccca697ced78))
* livelier choice and action surfaces, readable on every theme ([07243cb](https://github.com/glasshome/ui/commit/07243cb8194f97600afb7a97981dfba9f32ecd9f))
* **material:** Ink and Glow are dials; Poster retires ([a778089](https://github.com/glasshome/ui/commit/a778089c1e57966f595e69314cefd6b752849fb5))
* **option-card:** toned icon well and a resting tint in the card's colour ([29cff49](https://github.com/glasshome/ui/commit/29cff49a339c18d83da90d528b8cdba95f4648f0))
* **presets:** Retrowave, and a preset can carry a material ([6fab2a3](https://github.com/glasshome/ui/commit/6fab2a32c8576fa175b13cd73c6ffa5fb2ed51af))
* **spotlight:** a first-run tour primitive ([688192c](https://github.com/glasshome/ui/commit/688192c6b33258ef0319b234d81218f9aab97bb0))
* **spotlight:** a ring marks the target when there is no veil, and the bubble measures after its content settles ([2e3e04a](https://github.com/glasshome/ui/commit/2e3e04afee7918a8394dbe8738e6d9b093f75d32))
* **spotlight:** a scrim with a pressable hole and a bubble that follows its target ([cf42cc1](https://github.com/glasshome/ui/commit/cf42cc1b8f28d8365200e2e08c4d60e2c56833a5))
* **spotlight:** blocking keeps a targetless veil from passing presses through ([be3189f](https://github.com/glasshome/ui/commit/be3189fbea28253c6107e028aa88d039c32e47e8))
* **spotlight:** hole path and bubble placement, TRAVEL_MOTION ([16baacd](https://github.com/glasshome/ui/commit/16baacd86183428336b57c47e6dca6ad71820dd8))
* **spotlight:** live follows a target that moves under the pointer ([a1b1abf](https://github.com/glasshome/ui/commit/a1b1abfd2c9b593f5417dff0672124d6c99a2e55))
* **spotlight:** the bubble anchors to an element and points a tail at it ([b87f206](https://github.com/glasshome/ui/commit/b87f206980cee9cdddefe10bfcda3be626533144))
* **spotlight:** the bubble is an opaque popup with its arrow built in ([42602b2](https://github.com/glasshome/ui/commit/42602b21d3fa8bdba030d35cae0078af77245ee1))
* **spotlight:** the veil wears the modal scrim recipe, blur included ([1b1e4e4](https://github.com/glasshome/ui/commit/1b1e4e4fd5e46d7587fe87b0f7f7d84637e59230))
* themes v2 presets, chalk material and live theme studio parts ([0045de3](https://github.com/glasshome/ui/commit/0045de37aded3ef467ea6ff1ec6d4819e2998823))
* **tokens:** a theme recipe carries its material ([2a1c0e0](https://github.com/glasshome/ui/commit/2a1c0e0f250d63158f3a21db0132651f1e8d383d))
* **tokens:** material presets and a resolver that composes the host blur mode ([31b7c9d](https://github.com/glasshome/ui/commit/31b7c9d16921638cd3ba2ce311c8b9b2900f02c9))
* **widget-identity:** iconTone tints the icon pill ([7b1b5f3](https://github.com/glasshome/ui/commit/7b1b5f37b85f4107752e799ba4cd95457abc7992))


### Bug Fixes

* **button,radio,option-card:** readable text and glyphs on every theme ([64d844e](https://github.com/glasshome/ui/commit/64d844ec117a140c43dd578d100cdb30b7132fab))
* **button:** dark-mode filled buttons keep AA contrast ([9dd6479](https://github.com/glasshome/ui/commit/9dd6479daa6dcadf5d839513268a4f7f3e7ebe03))
* **gallery:** the Spotlight specimen's try names its button ([61e0d54](https://github.com/glasshome/ui/commit/61e0d54c9e9e65a3694cceaf3cd4b9347909498b))
* **glass:** cast and glow scale with the surface's lift, so a chip takes a third of a card's ([448e88c](https://github.com/glasshome/ui/commit/448e88ca6615d4964c1676743adf316176404f3d))
* **material:** refine print edges and neon bloom ([812429f](https://github.com/glasshome/ui/commit/812429fdded2d6862f61815feb972446cb8a58ba))
* **option-card:** a disabled card dims, its root now carries data-disabled ([277ae65](https://github.com/glasshome/ui/commit/277ae658cf47b732afe3fe86c96c8ce0751869cb))
* **overlay-classes:** keep FLOATING_PANEL's class string byte-identical after the surface split ([c1d64ed](https://github.com/glasshome/ui/commit/c1d64edf9336e49aa10af86b373d4d0b3d9440a2))
* **radio-group:** fill the picked radio so it reads at a glance ([f36e702](https://github.com/glasshome/ui/commit/f36e70240e34456b2fcd6769452fe5ecf0c49d97))
* resolve material blur at each surface ([c725158](https://github.com/glasshome/ui/commit/c725158888c2bfaab09af1c4a1ba18b8f14ee77b))
* **section-card:** tint header icons, keep SectionIcon neutral by default ([4e4d74a](https://github.com/glasshome/ui/commit/4e4d74ac1a7057422a50424a96506c657b0d1d63))
* **sliding-indicator:** measure in layout pixels while an ancestor zooms ([525307a](https://github.com/glasshome/ui/commit/525307ac6b58a7464d4415a5732b73adab95bdb9))
* **spotlight:** a 20px arrow ([b8a0b5f](https://github.com/glasshome/ui/commit/b8a0b5fc78515e93a572f953a73f4ebd3f430a8e))
* **spotlight:** a target is re-measured for a full window after it changes, since its motion may start late ([9bde2b5](https://github.com/glasshome/ui/commit/9bde2b5c71cbd314d21321ef8ab73692530c88cb))
* **spotlight:** an unmeasured scrim lets presses through, the bubble re-measures itself, and the caller owns the live region ([3c75131](https://github.com/glasshome/ui/commit/3c7513104d8d878cccd93bfcab4f799a783a9a9b))
* **spotlight:** measure until the target stops moving, so an animating widget is marked where it lands ([ca446a9](https://github.com/glasshome/ui/commit/ca446a9840fd3788ba64d7ee235bd60582092d85))
* **spotlight:** no travel transition while live, so the hole stays on a dragged target ([54628d3](https://github.com/glasshome/ui/commit/54628d312ddd93b80abf534f2f264fe341265998))
* **spotlight:** the positioner carries the overlay layer, so the veil never paints over the bubble ([74e1522](https://github.com/glasshome/ui/commit/74e15220e727b773e54d27b378ee566c59c7fa72))
* **spotlight:** the tail sits behind the panel, so only its outer half shows ([c3b6701](https://github.com/glasshome/ui/commit/c3b67018abb9f01517f5c173326437382652c9ed))
* **toggle-group:** round every segment so the focus ring follows the pill ([d0bb05a](https://github.com/glasshome/ui/commit/d0bb05a52682130aaa8004bcb1af29c9eda4580a))

## [1.18.0](https://github.com/glasshome/ui/compare/v1.17.0...v1.18.0) (2026-09-22)


### Features

* **tokens:** a theme recipe derives the palette from an accent and a surface ([cdcd0f6](https://github.com/glasshome/ui/commit/cdcd0f64f358a183515e9217f2dc18f61b23d7f4))
* **tokens:** readable-pair checks, a lightness fixer, and derived themes that settle their indicators ([fc282ef](https://github.com/glasshome/ui/commit/fc282ef132964830d4829862e5e17683fb8bfaaf))
* **tokens:** the derived primary settles per mode, so a fresh recipe has nothing to fix ([cc1ae54](https://github.com/glasshome/ui/commit/cc1ae545c7c481a17fabe8d2d8fc23cca3e45348))
* **tokens:** theme recipe, readability helpers, and theme-hued controls ([89198c1](https://github.com/glasshome/ui/commit/89198c18cc58c361962bfa5954bdcb69dd6f3c85))


### Bug Fixes

* **controls:** buttons and chips take the theme's corner instead of a fixed capsule ([98aa187](https://github.com/glasshome/ui/commit/98aa18743d877f2453fbc58d837acf1c1dceaf2a))
* **presets:** Ocean Breeze names its background by the registry's id, and the preset radii spread out ([3043f98](https://github.com/glasshome/ui/commit/3043f98e6a5f53f9f3116cdcb700360bc74909d0))
* **switch:** the lit knob wears the theme's hue, in whatever scope it sits ([1982b06](https://github.com/glasshome/ui/commit/1982b06ff27a60b09f06195b4b8ad2a96f20ef2a))

## [1.17.0](https://github.com/glasshome/ui/compare/v1.16.1...v1.17.0) (2026-09-21)


### Features

* **ui:** the houses wallpaper and the motion window live in the package, once ([dfae019](https://github.com/glasshome/ui/commit/dfae0198e70bfaa051e06198a12ea73e0667ab3a))


### Bug Fixes

* **ui:** the backgrounds export ships its own source ([1c78b53](https://github.com/glasshome/ui/commit/1c78b53c8f8b2a035190a622131f19efb200616b))

## [1.16.1](https://github.com/glasshome/ui/compare/v1.16.0...v1.16.1) (2026-09-20)


### Bug Fixes

* **dock:** the strip measures the box the app gave it, not its own surface ([4852136](https://github.com/glasshome/ui/commit/4852136c68b00ca1f837f7d43c26ffd8668841fb))
* **empty:** the specimen and the table well stop drawing a frame the primitive dropped ([5f5cfa3](https://github.com/glasshome/ui/commit/5f5cfa3a8f52e0f2d381d606269f039478fe2817))
* **empty:** the zero state draws no frame, so the surface under it owns the chrome ([509f397](https://github.com/glasshome/ui/commit/509f397adc520849bcf08a2de23f218c1ece06f5))

## [1.16.0](https://github.com/glasshome/ui/compare/v1.15.0...v1.16.0) (2026-09-19)


### Features

* **data-table:** a row that the keyboard can open, and a head that can stick ([abe43cf](https://github.com/glasshome/ui/commit/abe43cf15943906027761b1163c8f1aa0dbea100))
* **section-card:** FactRow, the key/value counterpart of ListRow ([7d2a323](https://github.com/glasshome/ui/commit/7d2a323f5d3c75385f95d5faaa09098f528e987d))


### Bug Fixes

* **data-table:** a table no longer caps its own height ([6335e94](https://github.com/glasshome/ui/commit/6335e94a3c15cef7cb8b16a64c239b6a26a82b44))
* **tabs:** a track with more tabs than room scrolls to them ([bb4beaf](https://github.com/glasshome/ui/commit/bb4beafaa8e574f22783f85651385f30d0a829e9))

## [1.15.0](https://github.com/glasshome/ui/compare/v1.14.0...v1.15.0) (2026-09-13)


### Features

* **pickers:** one trigger, and every picker can be unpicked ([0340a1a](https://github.com/glasshome/ui/commit/0340a1a6a87d29a20682b20363825cab67bf7734))

## [1.14.0](https://github.com/glasshome/ui/compare/v1.13.0...v1.14.0) (2026-09-12)


### Features

* **dock:** pages by whole items, a hold fill, and a rim for a mode ([05242cd](https://github.com/glasshome/ui/commit/05242cd2d8baf59b402c61cac6f508c7340fb463))
* **schema-form:** choices, labels, and rows named by their kind ([3802045](https://github.com/glasshome/ui/commit/38020451faac4a682c49d81ad1f197c64fb0c041))


### Bug Fixes

* **deps:** the json-schema types ship as a dependency ([4295398](https://github.com/glasshome/ui/commit/42953987959a4c51b0b1fe7b50a4c9dc737cbd1e))

## [1.13.0](https://github.com/glasshome/ui/compare/v1.12.0...v1.13.0) (2026-09-12)


### Features

* **gallery:** a floating top bar carries the areas ([4283668](https://github.com/glasshome/ui/commit/428366858a3fff728f42b5b231907fe571b086d0))
* **gallery:** a specimen for every component export, and triggers that resolve ([0d68aed](https://github.com/glasshome/ui/commit/0d68aeda4ab7e1578f0ff9819e30c928560510c4))
* **gallery:** coverage gate and trigger verification in CI ([fcf914c](https://github.com/glasshome/ui/commit/fcf914c76af743bb06280495238cd5f1b95d056d))
* **gallery:** dashboard and entity modal screens ([f93025e](https://github.com/glasshome/ui/commit/f93025e6252ae72edb70cc24fb3f9e56e2312bf7))
* **gallery:** foundations area ([6113f18](https://github.com/glasshome/ui/commit/6113f189f3cbaf0d12de12907ab816114feb10b2))
* **gallery:** iframe width stage ([1f06fef](https://github.com/glasshome/ui/commit/1f06fef17ced56313d8a223b1a2ffced6cc4c8f4))
* **gallery:** settings and wizard screens ([3a4ba70](https://github.com/glasshome/ui/commit/3a4ba70bb3217f6811adbfeaa9c16167f897de07))
* **gallery:** shared demo fixtures ([969ec9a](https://github.com/glasshome/ui/commit/969ec9a261fbcc8b6f33807f74fd7a4cfc661cf8))
* **gallery:** shoot routes, stages, reduced motion and trigger verification ([ece13ef](https://github.com/glasshome/ui/commit/ece13ef7bf10403034713345c26440689d0dc7ae))
* **gallery:** Specimen and Axis ([311b06c](https://github.com/glasshome/ui/commit/311b06c4c53f028251b3ced221e0ee3fe6471894))
* **gallery:** the dashboard screen shows live readings, not a catalog ([c7fa320](https://github.com/glasshome/ui/commit/c7fa320a693554b67abc1532cc81b3caa0eef48e))
* **gallery:** the dashboard's blocks are named exports ([79c10fa](https://github.com/glasshome/ui/commit/79c10fa7f02c3b441487dfca335161a3b128ab9f))
* **gallery:** the dock carries areas, the top bar carries pages ([b2713fd](https://github.com/glasshome/ui/commit/b2713fdcd27576daab3e41b8014882f9a3773055))
* **gallery:** three areas behind a hash router ([04fd2d1](https://github.com/glasshome/ui/commit/04fd2d198276f35ca1dc26f6e1a135ebc4cd2257))
* **gallery:** wire the foundations entries ([0049593](https://github.com/glasshome/ui/commit/004959357b7adc0c5901144d945d4a8aa5bc7985))
* **gallery:** wire the screens through the width stage ([347a9a3](https://github.com/glasshome/ui/commit/347a9a341ef97236e8394f1d58b89bd4da461236))


### Bug Fixes

* **gallery:** serve a favicon so the tab stops 404ing ([7d55c23](https://github.com/glasshome/ui/commit/7d55c2397024dd04dbcadf24368b8d1c5aed7e78))
* **gallery:** shoot clicks the stage, not the header chip ([64a86c6](https://github.com/glasshome/ui/commit/64a86c69b07aab2f08fba104c4e6fb0bbcccc27b))
* **gallery:** typecheck dev/ and bundle real icons ([c2fc978](https://github.com/glasshome/ui/commit/c2fc978a0af87de1af9f8cbd796a2acb9d160dc5))

## [1.12.0](https://github.com/glasshome/ui/compare/v1.11.0...v1.12.0) (2026-09-07)


### Features

* **theme:** --motion-play pauses a loop the ambient number cannot shorten ([6266892](https://github.com/glasshome/ui/commit/6266892547937ab3952a9057b9c82f226a84822b))

## [1.11.0](https://github.com/glasshome/ui/compare/v1.10.1...v1.11.0) (2026-09-07)


### Features

* **icon:** one inline-svg Icon fed by the host's icon source ([6ae5bcb](https://github.com/glasshome/ui/commit/6ae5bcbd32ac72da5a7dd045f4979b66b7b5c3c5))
* **theme:** --motion-ambient carries the host's motion window into widget shadow roots ([bbe44f0](https://github.com/glasshome/ui/commit/bbe44f0ac45ac2683df4e3c454798289acb2f60b))

## [1.10.1](https://github.com/glasshome/ui/compare/v1.10.0...v1.10.1) (2026-09-06)


### Bug Fixes

* ship the source the solid export condition points at ([3e41fde](https://github.com/glasshome/ui/commit/3e41fde009492f37266e30a84f81cf40c59b5a69))

## [1.10.0](https://github.com/glasshome/ui/compare/v1.9.0...v1.10.0) (2026-09-06)


### Features

* solid export condition, Card ornament, own Icon over iconify-icon ([e238462](https://github.com/glasshome/ui/commit/e2384625ac3b03f8c718aedefd01bd9a10b74f4b))

## [1.9.0](https://github.com/glasshome/ui/compare/v1.8.0...v1.9.0) (2026-09-05)


### Features

* **section-card:** SectionGroup owns labelled groups inside a card ([ce681d4](https://github.com/glasshome/ui/commit/ce681d4419cea08def38ec3a930639a4fc737337))
* **theme:** the warning tint, love, caveat and bebas are theme tokens ([496e519](https://github.com/glasshome/ui/commit/496e519ff47fae5d1f0504484d941a41a66199a5))

## [1.8.0](https://github.com/glasshome/ui/compare/v1.7.0...v1.8.0) (2026-09-03)


### Features

* **section-card:** ListRow, one shape for every settings list ([b1d8df3](https://github.com/glasshome/ui/commit/b1d8df34e7c14f89afa8f70f1d967536e5785654))


### Bug Fixes

* **alert:** the action centers against a multi-line body ([f1e6326](https://github.com/glasshome/ui/commit/f1e63268e200acd6eb7e33756739e0c8b7986f32))
* **sliding-indicator:** ignore a zero-size measure, retry on the next frame ([6c92807](https://github.com/glasshome/ui/commit/6c92807b38e9d8b11493891f5aba8322a196ea6f))
* **switch:** light wears the same on-knob tint as dark ([3549e9d](https://github.com/glasshome/ui/commit/3549e9d292bd4655de5569760b8564d83906c2ce))
* **switch:** one knob material, the track carries the state ([075b3fc](https://github.com/glasshome/ui/commit/075b3fc2a8048fce9ec70a655d62644b7678d4a1))
* **switch:** the knob dims when off, and stops matching foreground when on ([b1f2c49](https://github.com/glasshome/ui/commit/b1f2c49e49b8107815d3a5f5d94812c8da81a767))
* **switch:** the on knob reads lit through hue, not brightness ([cd4ba31](https://github.com/glasshome/ui/commit/cd4ba315aef5a12a35e071635ff06760a749b7a3))
* **tests:** answer iconify's fetches instead of reaching the network ([6622088](https://github.com/glasshome/ui/commit/66220887b4c0990a9b04e96ee16ecc63ecf86106))
* **theme:** light gets a surface ladder, and the ring follows primary ([5f45fce](https://github.com/glasshome/ui/commit/5f45fceabafaf103947854e29d0b58038c7aadd7))

## [1.7.0](https://github.com/glasshome/ui/compare/v1.6.0...v1.7.0) (2026-08-29)


### Features

* **charts:** tooltip wears Overlay, tone-driven segments, one well radius ([c4f22bb](https://github.com/glasshome/ui/commit/c4f22bba7e61a3c9a07cd7ba2d64aea7bf06b095))
* **compat:** keep HeroOption, BottomSheetHeader/Footer and Sheet bottom as deprecated aliases ([2b939fb](https://github.com/glasshome/ui/commit/2b939fb4e87e48e9d6ff9a7e6e4360284072a039))
* **dialog:** Header wrap, and one shot for the media and tab-row slots ([1d3fc58](https://github.com/glasshome/ui/commit/1d3fc588f354eacdec25fe7699778ad709f5f2e3))
* **dialog:** one modal part set for every family, one scroll owner, one page lock ([b0600c1](https://github.com/glasshome/ui/commit/b0600c1c11558fe5550f92180b4b5816d3f0a8bf))
* **dialog:** the shared Header takes media, the shared Body takes as ([2557e0f](https://github.com/glasshome/ui/commit/2557e0ff4fe67cffb480300da6792fb95d4e2d07))
* **field:** one stack, parent-owned gap, and Form* renders the Field parts ([ccc478b](https://github.com/glasshome/ui/commit/ccc478b282f96e5d638093754be6d62150e44fc7))
* **gallery:** DropdownMenu sub+checkbox, ContextMenu tone, HoverCard, data-table kit, charts ([6242849](https://github.com/glasshome/ui/commit/62428492805f969e5a620b59a6ee7962b826b867))
* **gallery:** forms catalogue shows every case this batch fixes ([aa09109](https://github.com/glasshome/ui/commit/aa09109162d995e1a8884c555a3c642a4e835c24))
* **gallery:** specimens for stat tiles, a padded card, the dock badge and a pinned tooltip ([5721860](https://github.com/glasshome/ui/commit/57218603fa9072267a888e9358e55859e976ae6f))
* **input-group:** shell owns focus and invalid through the glass knobs ([5f4c226](https://github.com/glasshome/ui/commit/5f4c22668e864593864de2fc79198f9143c4b17e))
* **lib:** named recipes for focus, control height, floating panel, pills and menus; gallery shot harness ([eed6425](https://github.com/glasshome/ui/commit/eed6425eee608cc63e0bda15f9fbf3f46bf16e3d))
* **lib:** shared segmented-item recipe for Tabs and ToggleGroup ([e46b0c0](https://github.com/glasshome/ui/commit/e46b0c07856f7153c0a04f19593cfce60ed1150c))
* **menu:** share Item/Sub/Checkbox/Radio parts between dropdown and context menus ([3108de6](https://github.com/glasshome/ui/commit/3108de6873b22711460b2e893e07280f1b17d92b))
* **motion:** morph, stagger and colour transitions; gallery walkthrough fixes ([29c6943](https://github.com/glasshome/ui/commit/29c694320ff190d8b12885682320c24763202680))
* **option-card:** sub-options are rows of the card (OptionChoice) ([fc88090](https://github.com/glasshome/ui/commit/fc880909842cf73da06e4a029e3541b76867ca9d))
* **option-card:** sub-options morph the card open; the motion pillar in SPEC ([2143ac5](https://github.com/glasshome/ui/commit/2143ac5e1697cf5aba9d3e3f75091e1c9978348f))
* **overlay:** HoverCardContent and Overlay wear FLOATING_PANEL ([85c18df](https://github.com/glasshome/ui/commit/85c18df71da3ee514a464f16110a99b9c1c944a2))
* **picker:** one field-trigger recipe, one list size and one search row in lib ([f892f2c](https://github.com/glasshome/ui/commit/f892f2cae39f09fafaaa58920f8ce5f57a0ac968))
* **pickers:** one PickerRow for area and entity rows ([c87afe7](https://github.com/glasshome/ui/commit/c87afe780572dc1df29aa9f48ab9328ccb6e19ba))
* **schema-form:** the generated form is the field stack ([9232f7b](https://github.com/glasshome/ui/commit/9232f7b7bc08c30b9ee75b0d2fe497feb06a0b59))
* **solid:** export the new DropdownMenu parts and TABLE_CELL_INSET ([3afa712](https://github.com/glasshome/ui/commit/3afa712142d6e754e343c631381f16b86b74e702))
* **table:** one head-cell recipe, gh-scroll, Button/Empty/Skeleton composed ([ac8f275](https://github.com/glasshome/ui/commit/ac8f275491f0ae57c0393162bc14889d43ac3a68))
* **table:** the flex family's head label is a token, not a p-0 override ([562c768](https://github.com/glasshome/ui/commit/562c76858c17ff6535ad73ca06d549d17925f8cf))
* **tabs:** layout=split, so a host lays the list and the panels out ([f9cc2ab](https://github.com/glasshome/ui/commit/f9cc2abe1e7fa513ac782547ad842928278b5355))
* **theme:** --radius-xs, and a size prop on Checkbox ([c987c7f](https://github.com/glasshome/ui/commit/c987c7f90dcde1d74c874a0a52b8edc8316adb5a))
* **ui:** export the thumb recipe from the package root ([3309fa2](https://github.com/glasshome/ui/commit/3309fa2c11b4d68207955b69263a25b2f74b76fc))
* **ui:** one thumb recipe and one focus ring across the toggle family ([b4bd11a](https://github.com/glasshome/ui/commit/b4bd11a3622e8f6da0c308eb4f186b53dc40ccee))


### Bug Fixes

* **bottom-sheet, field:** type only real buttons, tint only card labels ([a12a9a3](https://github.com/glasshome/ui/commit/a12a9a3ff2c64f6c6ee8990af91271fb80b5c66c))
* **charts:** restore RangeToggle's width, drop the no-op glass-rim knobs ([315b98e](https://github.com/glasshome/ui/commit/315b98e2ef131e7237e39faa90c42a49a3ac79ef))
* **ci:** kobalte 0.13.13 for the menu entry, typed tests ([ab43bbe](https://github.com/glasshome/ui/commit/ab43bbedf700efaf7dc466ccb4156936b68ca354))
* **color-slider:** clear Kobalte's track gradient inline, so one band runs edge to edge ([c6a828f](https://github.com/glasshome/ui/commit/c6a828f6f8aba16b3f31c03062feadb891c5a4f6))
* **color-wheel:** clamp the derived ring thickness to the range it lives in ([debe0ae](https://github.com/glasshome/ui/commit/debe0aeb68ea1f255500ca4c803df829816db8a2))
* **color-wheel:** size the ring from the thumb it carries ([21b1646](https://github.com/glasshome/ui/commit/21b164692d9f80fdf4eed86ac777cc658073e47d))
* **dialog:** a close button runs the bound onClick form too ([fc60eda](https://github.com/glasshome/ui/commit/fc60eda59349aa39a1af6743f26672a11844db94))
* **dialog:** a close button with text is named by its text, not by "Dismiss" ([1119df7](https://github.com/glasshome/ui/commit/1119df783d3703108d520cb2fbeee7f6e77a58f3))
* **dialog:** a registered Title names the panel, ariaLabel is only the fallback ([7d4db1b](https://github.com/glasshome/ui/commit/7d4db1b5f9c075830c65e603e640681076eb5811))
* **dialog:** align the Body content column with Header and Footer, keep pinch-zoom ([fb93b1f](https://github.com/glasshome/ui/commit/fb93b1f332e5734c082a931ff4b4b0b7e566a409))
* **dialog:** every modal family states its own role, and the sheet lock follows presence ([189adcb](https://github.com/glasshome/ui/commit/189adcb6cdec0084947dab3c73c617d8efdb7c48))
* **entity-selector:** the search input names the highlighted option; sheet search takes the touch height ([2b9be46](https://github.com/glasshome/ui/commit/2b9be4668326814c5ffe6e447d8ae4f662ca12f3))
* **form:** FormControl keeps the wrapper shape working ([055af99](https://github.com/glasshome/ui/commit/055af99581e452fc97b27a64a06fc2c60daf50f5))
* **form:** resolve a wrapped FormControl child once ([f9ac1b6](https://github.com/glasshome/ui/commit/f9ac1b685b3d473f4a752d6794c392c69ecf9e9a))
* **gallery:** a shot names its width, so a mobile run keeps the desktop one ([a4ee151](https://github.com/glasshome/ui/commit/a4ee15183dba509e8e7679ebe4c2332bcde1b11f))
* **gallery:** menu specimens wrap their items in the family's Group ([09a190b](https://github.com/glasshome/ui/commit/09a190bdd07cc52fd7ea668521dda440baa086de))
* **menu:** clip overflow, follow the highlighted item's tone, fix class merges ([250b3bf](https://github.com/glasshome/ui/commit/250b3bf58abb2d15676853c9711f29b08b5dacf6))
* **menu:** guard the muted svg color on data-tone, not an inert item class ([49ac5ab](https://github.com/glasshome/ui/commit/49ac5ab4e2e09777b960454a7059ba7d08e38e70))
* **menu:** one presentational wrapper between the menu and its rows ([de538dc](https://github.com/glasshome/ui/commit/de538dc4c841f2c17cbe16369e55f5ec5cba0631))
* **motion:** glass surfaces keep their knob transitions; stagger never scrolls ([e635e23](https://github.com/glasshome/ui/commit/e635e23ae2dac439dbe5871a728ee2d3c5945f15))
* **option-card:** flat choice rows, aligned with the title ([90066e1](https://github.com/glasshome/ui/commit/90066e1d93b696043c4f4690924fb14576e8d327))
* **option-card:** name the drawer container for the linter too ([3db703b](https://github.com/glasshome/ui/commit/3db703be41d32bf0da7d4389b41b4d4a81c15759))
* **picker:** opening a panel no longer scrolls the page to the top; inactive icon-library chips lose their glass edge ([7809dbc](https://github.com/glasshome/ui/commit/7809dbc6b4b8befbf2217ad33cbf691167807c3c))
* **pickers:** highlight a row at the row's own radius ([ce942fa](https://github.com/glasshome/ui/commit/ce942fa0d8dec6bc3ad00b7dbcec9660d5851a09))
* **popover:** carry the Kobalte parts across the surface wrapper ([a261bcc](https://github.com/glasshome/ui/commit/a261bcc8716074629c501fe77ed2c4b2b65642be))
* **schema-form:** stop a field label pointing at nothing ([0cffc62](https://github.com/glasshome/ui/commit/0cffc62bb79c23ef66e3f466f4cee0155654897b))
* **scroll-area:** deprecate ScrollBar as a no-op ([bf1765f](https://github.com/glasshome/ui/commit/bf1765ff5d39bb8c982073fd54fc46c23068cccf))
* **section-card:** no body slot without children; EmptyMedia names its kind twice ([2525fcb](https://github.com/glasshome/ui/commit/2525fcbbc20958a6e0b929b8e260cdca64692659))
* **sliding-indicator:** guard the fonts.ready continuation against post-unmount ([7985c07](https://github.com/glasshome/ui/commit/7985c07a0732069f0e273c84f879fd5ee5458a1b))
* **sliding-indicator:** observe every measured item, not just the container ([c42f772](https://github.com/glasshome/ui/commit/c42f772732e9117ecbcea0d7eba8f0c10ba881e6))
* **sonner:** one mobile breakpoint, shared with everything else ([0566427](https://github.com/glasshome/ui/commit/056642734048d4b618c4d52d87f851566b1fd3c4))
* **table:** keep TABLE_SCROLL_CLASS's default bound, type the bleed map ([8b65af8](https://github.com/glasshome/ui/commit/8b65af88f15e2f0bf800415fc33e9f3bc413c063))
* **tabs:** keep the layout union module-private, it has no consumer ([0f046cb](https://github.com/glasshome/ui/commit/0f046cb3083d8ac758c7777f9ac056001d7de363))
* **tabs:** root owns the content gap, trigger and indicator share one radius ([b46b090](https://github.com/glasshome/ui/commit/b46b09087238bac8e1f840048bb2ab9d969dbab7))
* **toggle-group:** drop the !important escape hatch, match indicator radius ([cd31df1](https://github.com/glasshome/ui/commit/cd31df19d0e4197c2d85757d036a8039c8261f0c))
* **toggle-group:** give a multi-select segment its hover back ([32e27bc](https://github.com/glasshome/ui/commit/32e27bc7ae2b83e6e2fbb472e13f87d547fe72e5))
* **toggle:** move the unpressed hover fill out of the shared variants ([9365c1a](https://github.com/glasshome/ui/commit/9365c1a5f11943db31e9e0ea3b0b42f08aad9644))
* **toggle:** outline variant wears glass instead of dead shadcn chrome ([1f666c1](https://github.com/glasshome/ui/commit/1f666c127afb4f1d4e8da09ca793fa078aa8d72d))
* **toggle:** pressed default variant's hover survives the glass takeover ([8b86a2b](https://github.com/glasshome/ui/commit/8b86a2b5355313229403cffd2bbfb3175b650e68))
* **ui:** one selection ornament, re-tap clears, indicator ignores row travel ([cc4412e](https://github.com/glasshome/ui/commit/cc4412e5070d59d4a7373d5e6b33fe892a02d7ba))
* **ui:** pin the widget tile footer, keep Kobalte's tooltip namespace, drop the static hover sheen ([381452a](https://github.com/glasshome/ui/commit/381452aceb7d2e17080c38def10a6625c198063b))

## [1.6.0](https://github.com/glasshome/ui/compare/v1.5.0...v1.6.0) (2026-08-28)


### Features

* **area-picker:** disabled mode ([da5200e](https://github.com/glasshome/ui/commit/da5200e98abba49d7effb420d9a220e857863ad8))
* **area-picker:** multi-select mode ([135fa77](https://github.com/glasshome/ui/commit/135fa77c2d917b7fba7e40c721add611434a7a46))
* **field:** FieldSubGroup, legend at the sub-heading rung, disabled dims descriptions ([9026d85](https://github.com/glasshome/ui/commit/9026d858220139fe9b0863e4c8d88636bfbc201f))
* **hero-action:** promote the setup wizard's card into the package ([7f76064](https://github.com/glasshome/ui/commit/7f76064e7b5cf5797c494d1e20025f82d33a95f2))
* **hero-option:** optional tick and an onPick that fires on re-pick ([4deb0ed](https://github.com/glasshome/ui/commit/4deb0ed6422dfdecd94a051793ce9da6ee935b46))
* **option-card:** hero size for wizard-weight pick-one screens ([9c29a23](https://github.com/glasshome/ui/commit/9c29a236029aab5829e0d8eccaf40f92b21b8004))
* **option-card:** selectable option cards over RadioGroup ([daac9ab](https://github.com/glasshome/ui/commit/daac9abfb1ddeab8c988aaf4b3ab866310102ec5))
* **step-indicator:** dots for steppers ([53dc662](https://github.com/glasshome/ui/commit/53dc6625c4c8164a17a75e521f038a5ea2175a3c))
* **switch-row:** description and disabled ([38bdde1](https://github.com/glasshome/ui/commit/38bdde1a44b4ca773fca3c20b1e4dddf0c7d9fc4))
* **switch-row:** optional leading icon ([4d04d6c](https://github.com/glasshome/ui/commit/4d04d6c1835f7d10d39dad1bc72b2c81cf47e4d2))


### Bug Fixes

* **field:** legend owns its space, sub-group stacks flush ([5a7e3d4](https://github.com/glasshome/ui/commit/5a7e3d4266a1546caf66ec5afa9025d6936c75ca))
* **input,dialog,field:** password reveal, quiet dialog scrollbars, generous field spacing ([cf69cd9](https://github.com/glasshome/ui/commit/cf69cd9b1d78f203b7273c4b39a5446b632545e1))
* **switch-row:** centre the switch when there is no description ([16f2ab1](https://github.com/glasshome/ui/commit/16f2ab1a49d2526068870a4ea0067edb32ff66b7))
* **switch:** pass aria labels through ([a03d8d5](https://github.com/glasshome/ui/commit/a03d8d5bea5097e1a81dfca0bb034aa74f89fedd))

## [1.5.0](https://github.com/glasshome/ui/compare/v1.4.0...v1.5.0) (2026-08-26)


### Features

* **image-picker:** household image gallery with upload, delete and quota copy ([be7205d](https://github.com/glasshome/ui/commit/be7205d650bd21b10200c64838c764da3b293929))
* **image-store:** host-provided image store singleton and imageUrl resolver ([26a79f5](https://github.com/glasshome/ui/commit/26a79f5a12b3e3e541b310213a565756d9935d3b))
* **media-store:** resolve a thumbnail variant for gallery tiles ([07ca3d0](https://github.com/glasshome/ui/commit/07ca3d07681f98838d4a4149bb44817cd61c3482))
* **media-tile:** promote the settings picture tile into the system ([b239c82](https://github.com/glasshome/ui/commit/b239c82853fd2921541070cfd3ebb25abd194899))
* **schema-form:** a list row previews its picture ([f32e667](https://github.com/glasshome/ui/commit/f32e66749482ffc7a172be417d281fdf24b3f36a))
* **schema-form:** render ImagePicker for the image-picker formType ([93bead5](https://github.com/glasshome/ui/commit/93bead5574e79f04f3eba859d5a24b3f401f6ebf))


### Bug Fixes

* **badge:** stop setting tier chips in all caps ([fd4699a](https://github.com/glasshome/ui/commit/fd4699ac8d28d4fca9313fb3b15ba1d44f8dea18))
* **carousel:** fade rides embla's flex track, and autoplay is reactive ([fc8021b](https://github.com/glasshome/ui/commit/fc8021b320fe0ca8ad484cdabc4360100012d69a))
* **image-picker:** add data-slot to picker trigger button ([b4ebe05](https://github.com/glasshome/ui/commit/b4ebe05b80e444441d5cafc0516bf54c084b1f6d))
* **image-picker:** let a broken tile recover when its src resolves ([c209c8b](https://github.com/glasshome/ui/commit/c209c8be09e715295194b09443d0999ffec367ac))
* **image-picker:** render a retryable failure state when the gallery index rejects ([7e8c5b6](https://github.com/glasshome/ui/commit/7e8c5b6597b551167c6a94e6abb4168090589e52))
* **image-picker:** render gallery load failure as an empty state, not an alert ([5d42123](https://github.com/glasshome/ui/commit/5d42123df65ead0656d534d6a5a5cc9879ae3fee))
* **image-picker:** resolve tiles through the store, contain store rejections ([0f7c625](https://github.com/glasshome/ui/commit/0f7c625bf83c1d7e4004ba963b59aaa4af47aa24))
* **image-picker:** server-owned quota readout via ImageStore.usage() ([1e6f716](https://github.com/glasshome/ui/commit/1e6f716de166482028d2549b1318debef2e9feca))
* **image-picker:** treat a row with no usable mime as not an image ([7189b50](https://github.com/glasshome/ui/commit/7189b50906a3d4ee5dc6e23ce0a0f19f8b2167bb))
* **image-picker:** wear a field, stay reopenable, and read empty as empty ([4da947d](https://github.com/glasshome/ui/commit/4da947db944b3794f676941a54fafe22bbd12072))
* **image-store:** add upload_failed error kind for unrecognised server errors ([33f2f67](https://github.com/glasshome/ui/commit/33f2f67f486e1f4249c9fdeb0f248192df7112b4))
* **media:** bound the picker gallery and mark an upload pending ([20b6a18](https://github.com/glasshome/ui/commit/20b6a183a0eab3e2b08b571468d35e62333f4fc7))
* **responsive-dialog:** let a close button choose its variant ([82a923d](https://github.com/glasshome/ui/commit/82a923da30ed57960290bac7ed4e525a6a59dc23))
* **schema-form:** a list item's group root drops its duplicate box and title ([d615c4b](https://github.com/glasshome/ui/commit/d615c4b7e0a97802b605c8f84539ebea282c6bb2))
* **theme:** drop the button appearance reset, it never addressed the gray box ([581d88b](https://github.com/glasshome/ui/commit/581d88b9748d6c3d18f8b52c04f0a265362e2279))
* **ui-tests:** satisfy check:types on image-picker and schema-form tests ([cf72e0f](https://github.com/glasshome/ui/commit/cf72e0f3483df2f5f2ad169600f265a5df70b4e3))

## [1.4.0](https://github.com/glasshome/ui/compare/v1.3.0...v1.4.0) (2026-08-22)


### Features

* **widget-identity:** mark widgets whose publish never completed ([e5652a0](https://github.com/glasshome/ui/commit/e5652a02f5731ddf9810a4891c6cf78becaef7fa))


### Bug Fixes

* **dock:** clear the overflow timers on cleanup ([b3b99a7](https://github.com/glasshome/ui/commit/b3b99a73cf0ad0c27c629104a30e54eac3cf561d))
* **theme:** reset button appearance so old WebViews stop native-painting raw buttons ([67e480e](https://github.com/glasshome/ui/commit/67e480e9e37f9d2fedc14c901e6f49139c616391))

## [1.3.0](https://github.com/glasshome/ui/compare/v1.2.0...v1.3.0) (2026-08-08)


### Features

* **glass:** add a --glass-sheen knob for the sheen ellipse size ([9506d7c](https://github.com/glasshome/ui/commit/9506d7cfc94fce7c416d3c0fa615a08cca48b702))


### Bug Fixes

* **alert-dialog:** make variant and size optional on AlertDialogAction ([c1c26be](https://github.com/glasshome/ui/commit/c1c26be722c417fd55fbdabe2f538fce9a484f32))
* **alert:** colour AlertTitle by the tone its parent resolved ([26d4e63](https://github.com/glasshome/ui/commit/26d4e632ded79ae9c62f8323b6e4f2470ad1d74d))
* **overlay:** blur behind the translucent overlay fill ([506c5be](https://github.com/glasshome/ui/commit/506c5be2cdb84334a154692c19b3ecff86af955e))
* **sheet:** float the side panel and match the dialog's chrome ([b64125c](https://github.com/glasshome/ui/commit/b64125cc19336bc8b266f03f877f2873572046e9))

## [1.2.0](https://github.com/glasshome/ui/compare/v1.1.2...v1.2.0) (2026-08-04)


### Features

* **alert-dialog:** variant prop on AlertDialogAction ([e45fc0a](https://github.com/glasshome/ui/commit/e45fc0aee027a3ae25cc5308337f217633d5dfbc))
* class-passthrough gate and structural-class lint ([f2c855f](https://github.com/glasshome/ui/commit/f2c855f6243d6a7cd6900a79d4d37cf01ff7e202))
* **schema-form:** controlled recursive form with list and variants fields ([38728fd](https://github.com/glasshome/ui/commit/38728fd49cb559c40c34c2e8504f037b829e72e7))
* **schema-form:** interaction polish and reusable list drag-reorder ([6e3a975](https://github.com/glasshome/ui/commit/6e3a975ce36ecd579f3b16a97eb72df45d42027b))
* **section-card:** merge caller classes via cn, add subtitleClass ([b276b07](https://github.com/glasshome/ui/commit/b276b07a2e9620f7f1f8b0ec911a8bb2db5e07ca))
* **slider:** thumbColors, fillTone, markers, minStepsBetweenThumbs ([577ed42](https://github.com/glasshome/ui/commit/577ed429026594f19d82377219a282ee6c37a00d))


### Bug Fixes

* **build:** keep type declarations during watch builds ([07f9abd](https://github.com/glasshome/ui/commit/07f9abdacc326b9c103898ebdf39fd08e9a8588f))
* make the light theme legible, and stop an off switch reading as on ([5f8f071](https://github.com/glasshome/ui/commit/5f8f0712b35d560a92b017b1b89285ee63c399d3))
* **schema-form:** clear drop transforms without transition ([6168d58](https://github.com/glasshome/ui/commit/6168d585ae6807553a312d515e68d81fa236f833))

## [1.1.2](https://github.com/glasshome/ui/compare/v1.1.1...v1.1.2) (2026-07-29)


### Bug Fixes

* **astro:** accept the attributes every component already spreads ([75b5bf6](https://github.com/glasshome/ui/commit/75b5bf690c80f85f35647312aa3f193e1148dbc7))

## [1.1.1](https://github.com/glasshome/ui/compare/v1.1.0...v1.1.1) (2026-07-29)


### Bug Fixes

* **carousel:** let the Astro twin accept the div attributes it spreads ([f61f626](https://github.com/glasshome/ui/commit/f61f6267395c6ca72f47cafffe17fbb5d3226008))

## [1.1.0](https://github.com/glasshome/ui/compare/v1.0.1...v1.1.0) (2026-07-29)


### Features

* **carousel:** add a server-rendered Astro twin ([7b0010c](https://github.com/glasshome/ui/commit/7b0010cb645493f815b58595a978cdd5b5bb3cd7))
* **carousel:** add fade and wipe transitions, autoplay, and dots ([e0d917b](https://github.com/glasshome/ui/commit/e0d917bd28cba356b6f5fd8876937ad8affc7bd5))
* **icon-picker:** own the icon picker, and dispatch SchemaForm on formType ([273a533](https://github.com/glasshome/ui/commit/273a533683f56cf87e62a71e5014bb883399efe9))
* **theme:** add a motion scale with reduced-motion built in ([e687f83](https://github.com/glasshome/ui/commit/e687f83e17fdd166359c50cb565a7f678d8b031b))


### Bug Fixes

* **carousel:** give the dots forEach a statement body ([4d68b08](https://github.com/glasshome/ui/commit/4d68b08e4c9941e12aa139663c912af1d4d79313))
* **carousel:** make the wipe transition actually read ([d820a2e](https://github.com/glasshome/ui/commit/d820a2eb9b62f121e4285d18fe4810d949195180))
* **entity-selector:** name the real filter when a device-class empties the list ([e366242](https://github.com/glasshome/ui/commit/e366242b901d7e55dd4a4d135f1a9794378510a5))
* **glass:** publish a descendant-readable tone ([fb6c98f](https://github.com/glasshome/ui/commit/fb6c98f9d37c3e9b7a0e130459f8415c22e685d0))
* lock the carousel autoplay and fade deps ([73f0668](https://github.com/glasshome/ui/commit/73f06688bd5da69d7602fb7586fc55c492c80a99))
* **section-card:** accept a class passthrough ([d21c1b5](https://github.com/glasshome/ui/commit/d21c1b5bf6244b1e2ecc9e3172b3fcdde8e1122c))

## 1.0.1 (2026-07-21)

### Fixed

- npm tarball now includes `src/lib/`: the `./astro/*` components import
  shared class recipes from `../lib/*`, which the 1.0.0 package left out
  (fine under a link: symlink, unresolvable from npm).

## 1.0.0 (2026-07-21)

First stable release. The API surface is frozen: removals or reroutes from
here on are semver majors.

### Breaking

- Removed Sidebar, Command, Calendar, Menubar and NavigationMenu (no known
  call sites; re-adding later is a minor).
- Dropped the `@glasshome/sync-layer` peer dependency. EntitySelector and
  AreaPicker read entity/area data through the new `EntityDataAdapter`:
  hosts call `provideEntityData(adapter)` at startup (or wrap a tree in
  `EntityDataContext.Provider`). The `isDemoMode`/`loadDemoData`/
  `unloadDemoData` re-exports are gone.
- Icons are iconify-only: every lucide-solid usage migrated to
  `@iconify-icon/solid` and the lucide-solid dependency is removed. Spinner
  now takes iconify Icon props instead of svg props.
- `tailwindcss` and `tw-animate-css` moved from dependencies to
  peerDependencies (they are build tools, resolved by the consumer's own
  build). `astro` declared as an optional peer for the `./astro/*` entries.
- Removed unused exports: `AlertDialogOverlay`, `AlertDialogPortal`,
  `SECTION_ROW_SURFACE`, bottom-sheet `TRANSITION_CSS`, `SheetState`,
  `SwitchProps`, WidgetCard default export. Legacy top-level `main`/`types`
  package fields removed (the `exports` map is the interface).

### Added

- `EntityDataAdapter` / `EntityDataContext` / `provideEntityData` /
  `useEntityData` plus the structural `EntityViewLike` / `AreaViewLike`
  view types.
- `@source "../../dist"` in the shipped stylesheet, so npm consumers'
  Tailwind builds see component class names without hand-pointed
  node_modules paths.
- Committed `bun.lock`; CI and publishes install with `--frozen-lockfile`.
- Release automation: release-please manages versions and GitHub releases
  from semantic commits; npm publishes use trusted publishing (OIDC).
- Glass frost slot (`--glass-frost`, `--glass-frost-size`,
  `--glass-frost-pos`): hosts can composite a pre-blurred backdrop under
  the glass formula's own material (fixes performant-blur mode losing the
  glass material).

### Fixed

- Type declarations now resolve under Node 16+ module resolution: all relative imports in emitted `.d.ts` files carry explicit `.js` extensions (previously only bundler resolution worked).
- `tokens/presets.ts` re-synced with `theme.css` after oklch value normalization (`--muted-foreground`).

### Added

- Test suite (vitest + happy-dom + @solidjs/testing-library): unit tests for the BottomSheet state machine, velocity tracker, and drag/scroll arbitration; token model tests (oklch parsing, theme derivation, hex gamut mapping, preset contract); render smoke tests for the core primitives.
- `check:types` (typechecks src + tests) and `check:publish` (publint + arethetypeswrong) scripts; both run in CI and gate npm publishes alongside lint, token sync, and tests.

### Changed

- Node engine requirement raised to `>=20`.
- README rewritten around the actual entry points (`/solid`, `/tokens`, `/astro/*`, `/styles`) and current component inventory.
