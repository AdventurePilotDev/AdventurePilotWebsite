// Single source of truth for review category ratings: the category list
// (portal inputs, review page, list filters, and worker validation all read
// from here), the frontmatter shape, and the computed overall.
//
// Frontmatter stores per-category integers only — `rating_lateral: 4` etc.
// The overall is ALWAYS computed from the categories (average), so the whole
// can never drift from its parts. Legacy entries with a scalar `rating:`
// keep working as an overall-only fallback (content.ts / detail page).

export const RATING_CATEGORIES = [
  {
    key: "lateral",
    label: "Lateral",
    heading: "Lateral performance (steering)",
  },
  {
    key: "longitudinal",
    label: "Longitudinal",
    heading:
      "Longitudinal performance (acceleration, braking, maintaining speed, cut-in performance)",
  },
  {
    key: "traffic",
    label: "Traffic",
    heading: "Traffic light and stop sign handling",
  },
] as const;

export type RatingKey = (typeof RATING_CATEGORIES)[number]["key"];

export type CategoryRatings = Partial<Record<RatingKey, number>>;

/** integer 1-5, or null when the value isn't a valid rating */
export function clampRating(value: unknown): number | null {
  return typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 5
    ? value
    : null;
}

/** parse rating_<key> frontmatter fields into a CategoryRatings object */
export function parseCategoryRatings(
  data: Record<string, unknown>
): CategoryRatings {
  const out: CategoryRatings = {};
  for (const c of RATING_CATEGORIES) {
    const v = clampRating(data[`rating_${c.key}`]);
    if (v !== null) out[c.key] = v;
  }
  return out;
}

/** average of the categories that are present; null when none are */
export function overallRating(ratings: CategoryRatings): number | null {
  const vals = RATING_CATEGORIES.map((c) => ratings[c.key]).filter(
    (v): v is number => typeof v === "number"
  );
  if (vals.length === 0) return null;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

/** snap to the nearest half star for display */
export function roundHalfStars(value: number): number {
  return Math.round(value * 2) / 2;
}