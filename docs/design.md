# Design Direction

## Concept: "night highway"

The logo is a road-sign diamond + chrome wordmark. The site should feel like headlights
on asphalt at night: near-black surfaces, chrome-white type, gold signage accents used
sparingly so they pop.

## Palette (measured from ap_logo.png)

| Token          | Value     | Use                          |
| -------------- | --------- | ---------------------------- |
| `gold`         | `#FDE01C` | CTAs, links, hover, accents  |
| `gold-deep`    | `#D9BE00` | pressed/active states        |
| `asphalt-900`  | `#101013` | page background              |
| `asphalt-800`  | `#1B1B1E` | cards, nav, footer           |
| `chrome`       | `#FCFCFB` | primary text                 |
| `steel`        | `#9AA0A6` | secondary text, borders      |

Gold is an accent, never a background fill: on near-black it reads as signage at night.

## Typography

- **Display:** Archivo (Black / Expanded) — heavy, condensed-uppercase energy matching
  the beveled wordmark. Alt: Overpass (derived from Highway Gothic, a thematic tie-in).
- **Body:** Inter.
- **Mono:** JetBrains Mono for version numbers, install commands, tech details.
- Self-host via `next/font`; uppercase + tight tracking for headings, generous line
  height for body.

## Motifs

- Dashed centerline: road-marking dashes as section dividers and scroll-progress bars.
- Diamond: the sign shape for badges, icons, and the favicon (crop of the logo).
  Never as button decoration — buttons stay plain text (owner decision, 2026-12-21).
- Chrome treatment: CSS gradient text (white→grey→white) for the hero wordmark echo.
- Subtle asphalt grain / headlight glow on hero backgrounds, never on content.

## Layout

- Dark theme default; generous whitespace; oversized type; gold pill CTAs.
- Full logo lockup for hero/footer; diamond crop for favicon and compact nav.

## Copy & trademark rules (hard constraints)

- Never use automaker names (e.g. the R-company) anywhere on the site; their lawyers
  are bulldogs. Frame reviews capability-based: "vehicles that work best with
  AdventurePilot."
- Do not invent copy. Prototypes use lorem ipsum; real copy gets workshopped
  deliberately before shipping. Placeholders may suggest structure, not wording.

## Open question: Rivian reviews placement

Recommendation: first-class section of this site (`/reviews/rivian` with its own
landing page, tagged MDX collection) so SEO authority consolidates in one domain.
Split into a separate blog/domain only if it outgrows the main site.

## Vertical rhythm (padding consistency rule)

One rule for every page, enforced with tokens in `:root` (globals.css). No page
may override `header`/`section` padding inline; new pages inherit it automatically.

| Token | Value | Used for |
| --- | --- | --- |
| `--pad-head-top` | 130px | every page header top (fixed nav is 66px + 64px clearance) |
| `--pad-head-bottom` | 44px | below the page title block |
| `--pad-section-top` | 19.2px | above section content |
| `--pad-section-bottom` | 92px | before the footer |

- Standard pages (home, models, blog, getting-started, contribute): header bottom
  + section top ≈ 63px between title block and content. Stacked home sections are
  separated by ≈ 111px (92 + 19.2).
- Detail pages (`main.detail`): the one sanctioned override — article hierarchy is
  intentionally tighter (header bottom 12px, section top = 75% of the token ≈ 14px,
  ≈ 26px gap). Header top and section bottom stay on the shared tokens.
- Road-closed pages are standalone centered layouts (`main.rc-main`) and exempt.