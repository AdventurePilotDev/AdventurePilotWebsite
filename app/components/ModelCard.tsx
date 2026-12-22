"use client";

import type { Entry } from "@/lib/content";
import Stars from "./Stars";
import { RATING_CATEGORIES } from "@/lib/ratings";
import type { RatingStats } from "./useRatings";

/**
 * Model card under the community-ratings paradigm: no author diamond
 * (entries have no single author), community stars instead — overall with
 * the exact average and rater count, plus one compact row per category.
 * Stats arrive from the batch API via useRatings; while loading the block
 * shows an ellipsis, on failure it renders nothing (graceful degradation).
 */
export default function ModelCard({
  entry,
  stats,
  reveal = false,
}: {
  entry: Entry;
  stats?: RatingStats | null;
  reveal?: boolean;
}) {
  const overall = stats?.avg?.overall ?? null;
  return (
    <a className={reveal ? "card reveal" : "card"} href={`/models/${entry.slug}`}>
      <h3>{entry.title}</h3>
      <div className="card-ratings">
        {stats === undefined ? (
          <span className="stars-count-note">…</span>
        ) : stats === null ? null : stats.total > 0 && overall !== null ? (
          <>
            <div className="review-summary-overall">
              <Stars value={overall} />
              <span className="stars-num">{overall.toFixed(1)}</span>
              <span className="stars-count-note">
                {stats.total} rating{stats.total === 1 ? "" : "s"}
              </span>
            </div>
            {RATING_CATEGORIES.map((c) => (
              <div className="review-summary-row" key={c.key}>
                <span className="rs-label">{c.label}</span>
                {stats.avg[c.key] !== null ? (
                  <Stars value={stats.avg[c.key] as number} size="sm" />
                ) : (
                  <span className="stars-count-note">—</span>
                )}
              </div>
            ))}
          </>
        ) : (
          <span className="stars-count-note">No ratings yet</span>
        )}
      </div>
      {entry.excerpt && <p>{entry.excerpt}</p>}
      {entry.tags && entry.tags.length > 0 && (
        <div className="tag-row card-tags">
          {entry.tags.map((t) => (
            <span className="tag-chip" key={t}>
              {t}
            </span>
          ))}
        </div>
      )}
      <span className="meta">MODEL · {entry.date || "LOREM"}</span>
    </a>
  );
}