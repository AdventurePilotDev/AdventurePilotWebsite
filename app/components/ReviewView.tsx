"use client";

import { mdToHtml } from "@/lib/review";
import Stars from "./Stars";

export type ReviewSection = { label: string; md: string };

/** one rated category row in the top summary block */
export type SummaryRating = { label: string; rating: number };

// Published reviews (and the portal preview, which mirrors them) show all
// ratings together at the top — overall plus one row per rated category —
// and keep the sections themselves pure prose. The authoring form groups
// each category's input with its section editor instead (PortalForm).
export default function ReviewView({
  overall,
  categoryRatings = [],
  sections,
}: {
  /** computed overall (category average, or legacy scalar); null hides the row */
  overall: number | null;
  categoryRatings?: SummaryRating[];
  sections: ReviewSection[];
}) {
  const hasSummary = overall !== null || categoryRatings.length > 0;
  return (
    <div className="review">
      {hasSummary && (
        <div className="review-summary" aria-label="Ratings summary">
          {overall !== null && (
            <div className="review-summary-overall">
              <Stars value={overall} />
              <span className="stars-num">{overall.toFixed(1)}</span>
            </div>
          )}
          {categoryRatings.map((c) => (
            <div className="review-summary-row" key={c.label}>
              <span className="rs-label">{c.label}</span>
              <Stars value={c.rating} size="sm" />
            </div>
          ))}
        </div>
      )}
      {sections
        .filter((s) => s.md.trim())
        .map((s) => (
          <section className="review-section" key={s.label}>
            <h4>{s.label}</h4>
            <div
              className="md-body"
              dangerouslySetInnerHTML={{ __html: mdToHtml(s.md) }}
            />
          </section>
        ))}
    </div>
  );
}