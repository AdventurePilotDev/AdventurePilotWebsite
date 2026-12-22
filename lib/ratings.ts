// Single source of truth for the rating categories: the category list the
// portal inputs, model pages, cards, list filters, and worker validation
// all read from, plus the shared validation/average helpers.
//
// Under the community-ratings paradigm the scores themselves live in
// RatingDO (one row per GitHub user, aggregate on read) — frontmatter
// carries no rating fields anymore. The overall is ALWAYS the average of
// the three categories, so the whole can never drift from its parts.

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

/** average of the categories that are present; null when none are */
export function overallRating(ratings: CategoryRatings): number | null {
  const vals = RATING_CATEGORIES.map((c) => ratings[c.key]).filter(
    (v): v is number => typeof v === "number"
  );
  if (vals.length === 0) return null;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}