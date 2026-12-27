# AdventurePilot Website

Public site for AdventurePilot (fork of SunnyPilot / openpilot): visibility,
models, getting started, blog, and a merch shop.

Design direction: "Daylight Signage" (see `prototypes/concept-2-*.html`).
Copy source of truth: `docs/copy-deck.md`.

## Stack

- Next.js (App Router, TypeScript) with `output: "export"` — fully static build.
- Content: MDX in `content/` (models now, blog later); frontmatter parsed with
  gray-matter, rendered with `next-mdx-remote`.
- Styling: plain CSS design system in `app/globals.css`, ported from the
  approved prototypes (tokens in `docs/design.md`).
- Hosting: Cloudflare — static export served by the Worker (`workers/src/worker.ts`)
  via the ASSETS binding; small dynamic endpoints (`/api/*`) live in the same
  Worker (OAuth portal, Stripe webhook — phase 2). Portal sessions use the
  `SessionDO` Durable Object so GitHub tokens remain server-side.
- Security headers: single source `workers/src/security-headers.json`; the
  Worker applies them to dynamic responses, and `scripts/emit-security-headers.mjs`
  (postbuild) writes `workers/transform-rule.json` for the zone-level Transform
  Rule that covers edge-cached static assets. Apply it in the CF dashboard/API
  once the zone exists (same two-layer pattern as MealDeck's landing Worker).

## Layout

```
app/                  Next.js routes + components (Header/Footer/RoadClosed)
content/models/       MDX model entries
lib/copy.ts           site copy (mirrors docs/copy-deck.md)
lib/content.ts        content loading helpers
workers/src/           Cloudflare Worker + security headers source
scripts/              postbuild header emitter
prototypes/           style prototypes (review artifacts, self-contained)
docs/                 requirements, architecture, design, copy deck
```

## Routes

`/` home · `/models` catalog + `/models/[slug]` entries · `/getting-started`
branches (dev/stg/rel) · `/blog` + `/shop` Road Closed (under construction) ·
404 → Road Closed.

## Develop / build / deploy

```
npm install
npm run dev        # local dev
npm run build      # static export to out/ (+ header emit)
npx wrangler dev   # local Worker + static assets
npx wrangler deploy
npm run test:security
```

CI: `.github/workflows/deploy.yml` builds and deploys on push to `main`
(needs `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID` secrets).

## Content pipeline

A PR is the content unit: add/edit MDX in a PR → CI builds + previews →
review → merge to main → atomic deploy. The contributor portal (GitHub OAuth →
PR generator) lands in phase 2 inside the Worker.