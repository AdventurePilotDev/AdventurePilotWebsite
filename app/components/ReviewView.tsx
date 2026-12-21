"use client";

import { mdToHtml } from "@/lib/review";
import Stars from "./Stars";

export type ReviewSection = {
  label: string;
  md: string;
  /** per-category rating shown beside the section heading, when present */
  rating?: number | null;
};

export default function ReviewView({
  overall,
  sections,
}: {
  /** computed overall (category average); null renders no overall row */
  overall: number | null;
  sections: ReviewSection[];
}) {
  return (
    <div className="review">
      {overall !== null && (
        <div className="review-overall">
          <Stars value={overall} />
          <span className="stars-num">{overall.toFixed(1)}</span>
        </div>
      )}
      {sections
        .filter((s) => s.md.trim())
        .map((s) => (
          <section className="review-section" key={s.label}>
            <h4>
              {s.label}
              {typeof s.rating === "number" && (
                <span className="review-section-stars">
                  <Stars value={s.rating} size="sm" />
                </span>
              )}
            </h4>
            <div
              className="md-body"
              dangerouslySetInnerHTML={{ __html: mdToHtml(s.md) }}
            />
          </section>
        ))}
    </div>
  );
}