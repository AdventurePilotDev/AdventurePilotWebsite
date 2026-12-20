"use client";

import { mdToHtml } from "@/lib/review";

export type ReviewSection = { label: string; md: string };

export default function ReviewView({
  rating,
  sections,
}: {
  rating: number | null;
  sections: ReviewSection[];
}) {
  const filled = Math.max(0, Math.min(5, rating ?? 0));
  return (
    <div className="review">
      {rating !== null && (
        <div className="review-stars" aria-label={`${filled} out of 5 stars`}>
          {"★".repeat(filled)}
          <span className="star-off">{"★".repeat(5 - filled)}</span>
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