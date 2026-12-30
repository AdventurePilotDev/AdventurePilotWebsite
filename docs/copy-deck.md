# Copy Deck

Finalized copy for the site. Prototypes and the build use these strings.
Rules: no invented copy outside this deck; vehicle/brand names appear only as
compatibility facts under the disclaimer; lorem ipsum for anything not here.

## Home

- **Hero headline:** Experience Openpilot 1.0 with AdventurePilot
  - Fact anchor: the dev branch is currently equivalent to openpilot 1.0.
- **Hero sub:** AdventurePilot has been carefully crafted and tuned to optimize
  your Openpilot experience with your favorite adventure vehicle.
- **Primary CTA:** Getting Started → /getting-started
- **Secondary CTA:** What models should I use? → /models
- **Models teaser heading (home):** Models that work best with AdventurePilot
  - Teaser shows **4-star-and-up** models only (owner's rule — the section
    claims "works best", so sub-4 models don't belong there); 3 most recent
    qualify, empty-state fallback when none do.
- **Models page h1:** Models are the driving agents behind AdventurePilot
- **Semantics:** "Models" = the driving models (agents) behind AdventurePilot,
  not vehicle models. Only one vehicle make is officially supported; its name
  is implied, never stated.
- **Concept 2 hero sticker:** End to End for All
- **Getting Started strip line:** Learn more about how to start using
  AdventurePilot. Click "Getting Started" to begin your new adventure.
- **Blog section heading (home):** Latest Blog Posts
- **Blog empty state (no posts yet):** "This road isn't ready for you yet." +
  lorem sub + link; replaced by the post list once posts exist.

## Models (/models)

- **Page intro:** Finding the right model can be hard. AdventurePilot
  contributors have spent countless hours driving different models. Their
  experiences can help inform what might work best for you, but we always
  encourage you to explore!
- Catalog entries use factual compatibility naming (brand/model/year as data)
  under the not-affiliated disclaimer.

## Ratings (community paradigm — 2026-12-22)

Model reviews became community ratings: any GitHub user rates three
categories per model; the overall is the computed average; prose sections
are gone (owner decision 2026-12-22). Label tier, vetoable:

- **Categories** (shared `lib/ratings.ts`): Lateral, Longitudinal, Traffic.
- **Model page:** summary block — overall stars + exact number +
  `N ratings` / `1 rating`; one row per category; `No ratings yet.`;
  signed-in: `Your rating` row with `revise` / `clear` chips, or
  `Rate this model`; signed-out: `Sign in with GitHub to rate`.
  Feedback: `Rating cleared.` / `Couldn't clear — try again.` /
  `Couldn't load ratings.` / `Loading ratings…`
- **Portal — rate mode:** intro `Ratings are public and immediate — one
  per GitHub account. Revise or clear yours anytime.`; picker
  `Pick a model…` with `+ Add a new model…` escape hatch; button
  `Save rating`; guards `Pick a model first.` and
  `Please rate all three categories (1-5 stars).`; success `Rating saved.`;
  `Slow down — try again in a bit.` on 429.
- **Rate-mode preview** (card-shaped, owner-reported fix 2026-12-22):
  once stars are picked it shows the rater's own rating — overall +
  chosen categories, noted `your rating` — with
  `Community: 4.0 from 3 ratings` beneath when the board has ratings;
  before any selection it shows the community state (average + count, or
  `No ratings yet`). Empty picker line:
  `Pick a model to preview its card.`
- **Portal — add a model:** `Add a new model` mode; `One-line description
  (optional)`; goes through the PR flow like blog posts.
- **Tags are optional** (owner decision 2026-12-21); empty-state hint
  reads `No tags selected — they're optional.`
- **Model cards** (owner decision 2026-12-22): no author diamond —
  community stars instead: overall + exact number + `N ratings`, plus one
  compact row per category; `No ratings yet` on empty boards. Cards and
  the /models filters hydrate from the batch ratings API.
- **Filters** (unified toolbar, prototype option A — owner-approved
  2026-12-22): one row — `Rating ▾` / `Tags ▾` popover buttons +
  `Clear all` (only when filters are active) + a live count line
  (`5 models` / `1 post`). Rating popover: one `Any` / `★1+` … `★5+`
  select per category, thresholds against community averages. Tags
  popover: **inline-control pills** (owner design 2026-12-22) — label +
  always-visible red ✕ (exclude) / green ✓ (include); the selected
  state tints the pill and darkens the chosen action; actions toggle,
  states are mutually exclusive, label tap clears. No popover heading
  text. Tap-away and Escape dismiss; one popover at a time. Blog list
  gets the Tags popover only. Empty result line:
  `No entries match the filters.`
- Worker strings (not UI): `all three category ratings (1-5) are required`,
  `Model entries are edited via pull requests`.

## Editing (portal edit flow — 2026-12-21; blog-only since 2026-12-22)

Label tier (vetoable). Under the community-ratings paradigm only blog
posts are portal-editable; model entries are catalog data edited via repo
PRs (the model-page `edit` chip is gone).

- **Detail pages:** `edit` chip (author or owner only, below the byline).
- **Portal, edit mode:** note line `Editing "<title>" — your changes open a
  pull request.`; button `Submit edit` (type select locked).
- **Errors:** `You can't edit this entry.` (not author/owner),
  `Couldn't load the entry.` (bad target / fetch failure), session-expired
  line reuses the existing portal string.
- **Byline:** `· updated <Month D, YYYY>` when an edit has merged.
- Worker strings (not user-facing UI): `You can only edit your own entries`,
  `Entry not found`, PR title `[portal] edit: <title>`.

## Getting Started (/getting-started)

- **Page h1:** Ready to start a new adventure?
- **Page intro:** Getting AdventurePilot onto your Comma 3x or Comma 4 is super
  easy.
- **Branch presentation:** dev, stg and rel are openpilot 1.0. dev is the
  featured/preferred line (flashy treatment); stg and rel are the conservative
  options.
- **Settings branch chips:** `ALL` means the feature is present on dev, stg, and rel;
  partial availability is labeled `dev today` or `stg + dev today`.
- **Install help:** No instruction line on the page. Each branch path has a
  "?" button that opens the install illustrations (comma 4 + comma 3X device
  screens, verbatim device UI) with that branch's URL pre-filled. *(owner
  decision, prototype approved 2026-12-20)*
  - **DEV (featured):** The preferred latest line. Stable enough for most, with
    the latest bug fixes and enhancements. Path: `adventurepilotdev/dev`
    *(drafted from owner notes — review)*
  - **STG:** Up-to-date and stable — reasonably current for those sensitive to
    change. Path: `adventurepilotdev/stg` *(drafted — review)*
  - **REL:** The most stable line, updated less often; misses out on a lot of
    the latest work. Path: `adventurepilotdev/rel` *(drafted — review)*

## Comments (model & blog detail pages)

- **Board label:** Comments, plus a count chip (`2 notes` / `1 note`)
- **Empty board:** No notes on this board yet.
- **Sign-in (signed-out visitors):** Sign in with GitHub to comment
- **Composer:** placeholder `Add a note…`; submit `Post comment`;
  live hint `N characters remaining` (singular `character remaining` at 1;
  max 2000, one shared constant with the worker's cap)
- **Errors:** `Couldn't load comments.` / `Couldn't post — try again.` /
  `Slow down — try again in a bit.` / `Sign in to comment.`
- **Moderation (owner only):** `hide` chip on each comment; hidden comments
  stay in place, dimmed, with a dashed `hidden` chip and a `restore` chip;
  hiding also raises a transient line — `Comment hidden.` with an underlined
  `undo` action (~6s)
- Bodies are plain text (no markdown, no HTML). *(owner-approved
  2026-12-21; labels accepted as drafted)*

## Blog engagement (blog detail pages)

- **Like:** `Like` → `Liked`; count uses `1 like` / `N likes`. Anonymous,
  one-way per browser, with server-side rate limiting. *(prototype labels;
  owner review)*
- **Share:** `Share this post`; compact X/Facebook/Bluesky logo buttons and a
  copy-link icon, with accessible labels and tooltips.
  Feedback: `Link copied.` / `Couldn't copy link.`
- **Like errors:** `Couldn't load likes.` / `Couldn't update like — try again.` /
  `Slow down — try again in a bit.`

## Home — Discord band

- **Heading:** Find us on Discord
- **Sub:** Join the AdventurePilot Discord to chat with other users, share your
  experiences, or report bugs. *(owner-provided)*
- **CTA:** AdventurePilot on Discord → https://discord.gg/eDteBxbte8
- **Nav GitHub link:** https://github.com/AdventurePilotDev/AdventurePilot
  *(the fork repo itself, not the website repo)*

## Empty states & road-closed bodies

- Standard body *(owner-provided)*: "This content is being worked on. Keep an
  eye out on our Discord or Blog for the latest news." — "Discord" links to
  /#discord, the home page anchor on the "Find us on Discord" band.

## Blog / Shop

- Both ship as generic ROAD CLOSED under-construction pages (barricade-stripe
  signage treatment). Real copy to be workshopped when the sections ship.

## Legal (disclaimer)

- **Footer copyright:** © 2026 · AdventurePilot *(owner-set)*

- **Short (footer, all pages):** AdventurePilot is alpha software, provided
  as-is with no warranty. Not affiliated with comma.ai, sunnypilot, or any
  automaker.
- **Full (Models, Getting Started, footer expand):** AdventurePilot is an
  independent fork of sunnypilot, which is itself a fork of openpilot by
  comma.ai. It is alpha software: provided as-is, with no warranty, for
  research purposes, and is not a product. You are responsible for complying
  with local laws and for the safe operation of your vehicle. AdventurePilot is
  not affiliated with or endorsed by comma.ai, sunnypilot, or any automaker;
  vehicle names appear only as compatibility facts.

## Open items

- House style for "openpilot"/"Openpilot"/"comma 3X"/"Comma 3x" capitalization:
  pick one form and enforce site-wide.
- Branch card copy above is drafted from owner notes; owner reviews in prototype.
- Blog/shop real copy pending section launch.