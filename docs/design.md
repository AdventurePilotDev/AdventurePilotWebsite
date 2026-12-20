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