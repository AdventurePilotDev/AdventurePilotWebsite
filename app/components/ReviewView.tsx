"use client";

import { mdToHtml } from "@/lib/review";
import Stars from "./Stars";

export type ReviewSection = {
  label: string;
  md: string;
  /** per-category rating shown beside the section heading, when present */
  rating?: number | null;
};

// Stars live with their sections — no standalone overall row here. The
// computed overall belongs to list cards (skimming) and the portal's
// hint line (authoring feedback), not the published review body.
export default function ReviewView({
  sections,
}: {
  sections: ReviewSection[];
}) {
  return (
    <div className="review">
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