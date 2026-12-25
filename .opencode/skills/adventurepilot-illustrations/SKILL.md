---
name: adventurepilot-illustrations
description: Build, revise, and QA the instructional illustrations for the AdventurePilot site (getting-started page) in the Daylight Signage language - SVG masters, animated GIF/MP4 interaction gifs, and schematic comma-3X/comma-4 device-UI path mocks. Use when adding or reworking these illustrations, regenerating animation assets, translating device behavior into motion, or reviewing illustration fidelity and consistency.
---

# AdventurePilot Illustrations

Instructional illustrations show users how to operate the product: interaction
gifs (gear stalk, wheel controls) and schematic device-UI mocks ("how to reach
this setting"). They live in `public/illustrations/` (masters + served assets,
moved there when the prototype ported into the live app), are referenced from
`app/getting-started` via `/illustrations/...`, and the superseded prototype
page reaches them as `../public/illustrations/...`. This skill encodes the
design contract, the pipeline, the approved animation paradigms, and the
mistakes already paid for once.

## When to use

- A new interaction illustration or device-path mock is needed.
- An existing gif/mp4/mock must be revised (shape, timing, semantics).
- Illustration assets must be regenerated after source SVG edits.
- QA: consistency across the asset set, encoding artifacts, pause behavior.

## 1. Design contract (copy from the site, don't invent)

- Daylight Signage concept 2: paper `#FCFCFB`, ink `#101013`, gold `#FDE01C`,
  ink-soft `#565B61`; Overpass (display) / Inter (body) / JetBrains Mono (chips).
- Hard shadow on figure frames: `6px 6px 0 var(--ink)` - black/ink, matching
  `.card`. Lesson paid: an early figure used `var(--line)` and was corrected.
  Before styling a new component, read the existing one it must match.
- 2px ink borders, 10px radius, gold swipes/zones for emphasis, mono chip text
  for on-illustration labels.
- Status-ring color language for engagement states (see stalk gifs).

## 2. Ground in source before drawing

- Gesture/behavior semantics: verify against the fork source, not memory.
  Sparse clone at `/tmp/opencode/ap-src`; MADS example:
  `openpilot/sunnypilot/mads/mads.py`. Prose availability/paths:
  instructions branch docs via
  `https://raw.githubusercontent.com/AdventurePilotDev/AdventurePilot/instructions/<doc>.md`.
  Lesson paid: a contested direct-entry tail was drawn into the MADS gif and
  later deleted after source review (v3).
- comma 3X settings menu structure: `selfdrive/ui/sunnypilot/layouts/settings/settings.py`
  (top-level panel list) + per-category layouts. comma 4 (mici):
  `selfdrive/ui/mici/` - settings home and panels are `NavScroller` side-scrolls
  of `BigButton`s; on/off = one pill top-right (`BigToggle`), multi-state = a
  pill stack with the selected one lit (`BigMultiToggle`), step params = grey
  value text (`ParamStepButton`). Panel buttons carry NO icons; home buttons do.
- Sunnylink schema presence per branch: `sunnypilot/sunnylink/settings_ui_src/pages/*.yaml`
  (`key:` fields); grep with word boundaries so `ModelSpeedBoost` never matches
  `ModelSpeedBoostMinSpeed`. Prefer keys that exist only with the full feature
  (Screen Saver keys off `ScreenSaverText`/`ScreenSaverLogo`, not `ScreenSaverEnabled`,
  because rel carries only the basic switch).

## 3. Canvas and asset conventions

- Every animated asset in a set shares ONE canvas size. Lesson paid: wheel gifs
  diverged (812x356 vs 812x416) and needed retrofit padding + subject alignment.
  Set the canvas before the first frame; align subjects at a fixed offset.
- Source of truth: editable SVG masters (`*.svg`), rendered at 2x viewport via
  Playwright with DOM manipulation per state, assembled with Pillow:
  `quantize(colors=64, method=Image.MEDIANCUT)` per frame, `save_all` with the
  frame duration list, `loop=0`. Re-saving a palette P-mode frame-by-frame
  bloats ~5x (322KB -> 1.7MB paid); always go through the RGB quantize pipeline.
- GIF delays are multiples of 10ms -> encode MP4 at `-r 100 -vsync cfr` so
  per-frame timing survives exactly. Muted, `loop`, `playsinline`, `preload=metadata`,
  poster = frame 0 PNG (guarantees the paused default state on every browser).
- GIFs cannot be paused natively (no animation-play-state for images). If a
  play/pause control is wanted, the player wraps a muted looping MP4 + poster
  (`.gif-player` in the prototype); keep the gif as the editable master.
- Verify encodings by extracting mid-motion frames (chip text is the worst case
  for artifacts). At 100fps CFR, gif frame k starts at mp4 frame
  `cumulative_ms/10` - not at index k. Lesson paid: guessed indices and looked
  at rest frames.
- Encoder: `ffmpeg-static` via npm in `/tmp/opencode/ffm`
  (`npm i ffmpeg-static`; binary at `node_modules/ffmpeg-static/ffmpeg`).
- Icons: draw our own ink-line glyphs in an inline `<symbol>` sprite. Comma UI
  icon assets are Git-LFS pointers AND comma brand assets: never bundle them.
  Schematic screens blur non-target rows/cards (`filter:blur(1.1px);opacity:.6`)
  so shifting sub-menu placement never reads as literal, with the footnote
  "Paths adapted from the AdventurePilot instructions docs. Screens are
  schematic; blurred items are neighbors, not literal placements."
- Stroke weight equivalence: when the same unit appears on canvases of different
  sizes, compute the on-screen stroke (unit_strokes * canvas_display_ratio) so
  weights match visually. Lesson paid: wheel border stroke 6 chosen for that.

## 4. Approved animation paradigms (owner-signed; don't relitigate silently)

- Press: gold-tinted zone clipped to the control + large gold circle as the
  press point. No glow. No rotation/skew (rejected as confusing - face-on view,
  press is a push-in). Tap vs hold encoded by duration. A mono text chip per
  press ("Press once: +1 mph", "Press + Hold for 1 second: +5 mph"). Each press
  = 5-frame fade-in/out envelope (`Image.blend`).
- Scroll: knurl marquee via animated `patternTransform="translate(0,dy) rotate(45)"`;
  the loop is seamless only when the translate distance is a multiple of the
  lattice period (9*sqrt(2) ~ 12.7u for the 45deg knurl). Rims static; directional
  chevrons outside the pad (grey at rest, gold+ink when active); persistent
  caption chip ("Scroll: cycle driving personality").
- Stalk gestures: full down engages; tap up while engaged disengages openpilot
  and enters MADS; long push up past detent = full disengage with flash.
- Device mocks: comma 3X = 2:1 full screens with list rows; comma 4 = slim
  304x136 screens with the side-scroll strip of uniform cards (label centered,
  control right), menu name pinned to the top of the screen, strip vertically
  centered below it. One card size for both menu levels, room for the tallest
  content inside.
- Motion review loop: render frames -> assemble -> extract sample frames ->
  LOOK at them with the read tool -> iterate with the owner on screenshots.
  Shape/paradigm decisions get locked explicitly (wheel took v1-v4; the press
  paradigm and scroll paradigm were each approved before final assembly).

## 5. Verification discipline (every mistake in this list was paid in real time)

- Run `python3 scripts/check-illustration.py` after any regeneration: census of
  dimensions/frames/durations/sizes per asset, flags gif-vs-poster dimension
  mismatch. Exit 1 on mismatch.
- Playwright screenshots: cache-bust images (`?v=` on the page AND on the asset
  if it changed) and confirm `naturalWidth/naturalHeight` before trusting what
  you see. Lesson paid: a stale cached gif "verified" the old dimensions.
- Page `evaluate` functions: wrap in try/catch and ALWAYS settle the promise
  (synchronous res or race). An async throw inside a setTimeout callback leaves
  the promise unsettled and hangs the tool call (owner noticed the stuck calls).
- Modal Escape tests need a trusted key press; a synthetic `KeyboardEvent`
  dispatched on `document` may not reach `window` listeners.
- Clear `localStorage` when testing "unset" states (the harness pick persists
  and silently restores itself between runs).
- Test artifacts (screenshots, extracted frames) go to `/tmp/opencode`, never
  the project root; `rm` them before committing.
- `pkill -f "[h]ttp.server 8799"`: the bracket trick protects the pattern
  itself, not the rest of your command line - if the same shell command also
  contains the literal string, it kills your own shell. Separate invocations.
- Serving: the prototype fetches `../content/settings.json`, so the review
  server runs from the repo root; old bookmarks hit the root redirect shim.
- Regression-check the whole surface after data/pipeline changes (all filter
  states, modals, pause behavior), not just the touched asset. A regression
  (recs computed before the category filter) survived several manual rounds
  before a scripted check caught it.

## 6. Iteration and copy rules

- Show a screenshot each round; lock decisions in words ("v4: one-piece rocker,
  taper ~12deg, no outer panel") so revisions stack instead of thrash.
- Behavior semantics come from source/docs; copy comes from owner sign-off.
  Draft copy is always flagged; never commit unapproved copy as final.
- One commit per verified iteration; commit only after owner confirmation of
  the round's screenshots.

## 7. Asset inventory (as of 2026-12-25)

- `rivian-right-stalk.svg` + `.gif` (11f/5.95s) + `.mp4`/`-poster`
- `rivian-right-stalk-mads.gif` (15f/6.65s) + `.mp4`/`-poster` (path A only)
- `rivian-wheel-buttons.svg` + `.gif` (25f/9.29s, 812x416) + `.mp4`/`-poster`
- `rivian-wheel-scroll.gif` (14f/3.41s, 812x416) + `.mp4`/`-poster`
- Player component + sprite: live app as `app/components/GifPlayer.tsx` and
  the `ic-*` sprite in `app/components/InteractSection.tsx`; the superseded
  prototype keeps its own inline copies (`.gif-player`, `.interact-tab`,
  `#pathModal`, sprite).