# Architecture

## Recommendation: static-first React, REST only where dynamic

- **Frontend:** Next.js (React, App Router) with static generation / ISR.
  - Visibility is goal #1, and SEO + Core Web Vitals favor pre-rendered pages over a
    client-rendered SPA fetching a REST API. Static-first wins both without extra work.
- **API:** Next.js route handlers for the few dynamic pieces (newsletter signups,
  Stripe webhooks, order lookup). No standalone API server needed at this scale.
- **Content:** MDX files in-repo for blog + Rivian reviews (git-based workflow,
  zero CMS attack surface, trivial to back up and review).
- **Merch:** Stripe-hosted Checkout (Buy Buttons / Payment Links). Never build custom
  checkout: offloads PCI scope and removes the biggest security liability.
- **Styling:** Tailwind CSS with design tokens derived from the logo (see design.md).
- **Hosting:** CDN/edge (Vercel or Cloudflare Pages) for cache-first delivery.

## Why not Rust-first

- Rust (Axum) is a great fit for high-throughput APIs, but a marketing/blog/merch site
  is I/O- and content-bound, not compute-bound. A Rust backend here adds a second
  deployment and forces client-side rendering (or a second prerender pipeline) for no
  measurable gain.
- Keep it as a phase-2 option: if AdventurePilot grows dynamic features (telemetry
  dashboards, leaderboards, fleet APIs), add a small Axum service beside the site.
  The headless-friendly structure above makes that swap clean.
- If Rust-from-day-one is still desired: Axum REST API + Next.js frontend is viable,
  accept the extra ops and the SEO care (prerendering) it demands.

## Performance checklist

- Static generation for all marketing/blog pages; ISR only where content changes live.
- Self-hosted fonts via `next/font` (subset, `font-display: swap`).
- Optimized images (next/image), zero-JS pages where possible (React Server Components).
- Edge/CDN caching, long cache TTLs for hashed assets.
- API read edge cache + per-isolate session cache (see "API read caching" below).

## Security checklist

- Stripe-hosted checkout (no card data touches us).
- Static pages = minimal attack surface; dynamic routes limited and validated.
- Security headers (CSP, HSTS, X-Content-Type-Options), webhook signature verification.
- Least-privilege secrets; automated dependency auditing (Dependabot/Renovate + audit).

## Accepted-risk notes (comments & sessions)

- The `portal_token` cookie is HttpOnly/Secure/SameSite=Lax with a 1h
  lifetime, but the GitHub token it carries stays valid until revoked —
  revoking the OAuth grant is the kill switch.
- The Durable Object rate limiter fails open on DO errors by design: a
  broken limiter must not take the portal or the note board down.
- Comment reads are capped per-IP (120/min); the owner `all=1` view would
  cost a GitHub `/user` call per request, but the token→login cache below
  reduces that to at most one call per 10 minutes per isolate.

## API read caching (2026-12-22)

Two latency layers, both motivated by the "sections load one at a time"
report: client-side reads (ratings, comments) each waited on a chain of
sequential Durable Object hops, and every authenticated request paid an
uncached GitHub `/user` round trip.

- **Token→login cache** (`loginFromRequest`): the GitHub login behind a
  `portal_token` is cached per isolate for 10 minutes. Only successful
  lookups are cached (a GitHub blip must not pin a visitor to
  "logged out"). Isolates are ephemeral and unshared — this is a
  latency optimization, never a correctness store. A GitHub username
  change takes up to 10 minutes to propagate per isolate.
- **Edge cache for anonymous reads**: `GET /api/ratings` (single +
  batch) and `GET /api/comments` are served from the Cache API for
  ~60s. Two guards keep personalization out of shared entries: a request
  carrying `portal_token` never reads or writes the cache (responses
  carry the caller's `mine` rating), and `?all=1` is excluded (owner-only
  hidden comments). The `x-ap-cache-ts` response header marks cached
  hits and doubles as the age check.
- **Invalidation**: any successful mutation (rate, clear, comment,
  hide, restore) deletes the exact list URL it changed, so the actor
  sees their own write immediately. The batch `?slugs=` URL can't be
  enumerated (any slug subset could be cached), so list pages converge
  on the 60s TTL — acceptable for community averages. Cache entries are
  per-host: the workers.dev twin caches separately and converges on the
  same TTL.

## Community ratings paradigm (2026-12-22)

Model reviews became community ratings. The split follows the site's
existing lines: **catalog stays in git** (PR-gated proposals), **scores
live in a Durable Object** (instant, any GitHub user), **comments are
unchanged**, and **blog posts keep the prose + PR pipeline**.

- `RatingDO` (one per model slug): `ratings(login PRIMARY KEY, lateral,
  longitudinal, traffic, updated)` — one row per user carrying the whole
  triple, so revise = UPDATE and retract = DELETE, and averages can never
  double-count. Every mutation appends to `rating_log` (ratings are
  mutable; the log is the record).
- Endpoints share the house guards: `GET /api/ratings` (single aggregate +
  `mine` when a cookie is present, `?slugs=` batch for lists, owner-gated
  `?all=1` per-rater audit), `POST /api/ratings` (upsert own triple),
  `POST /api/ratings/clear`. Method-scoped rate limits; the GET cap
  mirrors comments because `mine` costs a GitHub `/user` call.
- Ratings are open to **any GitHub user** (like comments) — no allowlist.
  New-model proposals and blog posts keep the allowlist + PR flow.
- Portal editing is **blog-only** now; model entries are edited via repo
  PRs (the prefill and submit endpoints both enforce this).
- Model pages: `RatingPanel` (client) shows the aggregate + the caller's
  own rating with revise/clear; the byline is the entry date (no author).
  SEO titles/canonicals/sitemap are unchanged.
- Known v1 limits (resolved 2026-12-22): list-page cards and the /models
  filters hydrate from the batch ratings API (`useRatings`); the home
  teaser's "works best" gate (community overall >= 4) runs client-side in
  `ModelCardGrid` over an 8-model candidate list — on a fetch error it
  degrades to the newest models ungated, and an empty gated set shows the
  shared empty state.

## SEO posture

- Per-page `metadata`/`generateMetadata` with a `%s — AdventurePilot` title
  template; detail pages use the entry's own title + frontmatter excerpt as
  description and `og:type: article`. Every page carries a canonical on
  `adventurepilot.dev`, which also neutralizes the workers.dev twin as
  duplicate content.
- `app/sitemap.xml` builds from the static routes + `getEntries()` (blog
  omitted while empty; `/shop` is a noindexed road-closed placeholder and
  excluded); robots.txt points at the sitemap.
- Structured data (JSON-LD) deliberately deferred until ~10 reviews —
  Google's review-snippet policies are strict for self-published reviews.

## Entry editing (portal edit flow)

- Edits go through the same PR pipeline as submissions — nothing writes to
  `main` directly, and every change stays reviewable in git history.
  Authorization: the signed-in GitHub login must be the entry's frontmatter
  `author` **or** in `OWNER_LOGINS`, and must be allowlisted (same gate as
  new submissions). Checked server-side on both the prefill fetch
  (`GET /api/portal/edit`) and the submission; the client chip is a hint.
- The edit is applied on top of the file as it exists on **upstream main**
  (fetched fresh), and the contributor's fork is synced (`merge-upstream`)
  before branching, so the PR diff contains only the edit. The slug is
  locked at creation — titles can change, URLs never move.
- Frontmatter parsing/serialization for the worker lives in
  `workers/src/frontmatter.ts` (gray-matter is Node-only); the Next build
  side keeps gray-matter. Shared validation/serialization for create and
  edit paths: `buildEntryContent` + `renderFrontmatter`/`renderMdx`.
- Edits stamp `updated:` (the original `date:` is preserved); the byline
  renders `· updated <date>`. Authorship is keyed on the immutable GitHub
  login everywhere (frontmatter, comment rows, PR history) — display-name
  changes can't break attribution; a deleted account only 404s the avatar
  (hidden on error).
- Known v1 limit: two simultaneous edit PRs on one file conflict at merge
  (GitHub's conflict UI resolves it).