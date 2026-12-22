"use client";

import type { Entry } from "@/lib/content";
import { COPY } from "@/lib/copy";
import { useRatings } from "./useRatings";
import EmptyState from "./EmptyState";
import ModelCard from "./ModelCard";

/**
 * Home teaser grid: one batch fetch, then a ModelCard per entry.
 *
 * The "works best" gate (community overall >= minOverall) lives here, not
 * at build time — scores come from the ratings API, so the server passes a
 * wider candidate list and this component filters + slices once the data
 * lands. Failure modes: while loading, a quiet placeholder; on a fetch
 * error, the newest entries ungated (the teaser keeps working); when the
 * gate empties the list, the shared empty state with its contribute link.
 */
export default function ModelCardGrid({
  entries,
  minOverall = 4,
  reveal = false,
}: {
  entries: Entry[];
  minOverall?: number;
  reveal?: boolean;
}) {
  const { ratings, error } = useRatings(entries);

  const loaded = entries.some((e) => e.slug in ratings);
  const shown = error
    ? entries.slice(0, 3) // graceful: newest models, gate skipped
    : entries
        .filter((e) => {
          const v = ratings[e.slug]?.avg?.overall;
          return typeof v === "number" && v >= minOverall;
        })
        .slice(0, 3);

  if (!loaded && !error) {
    return <p className="form-msg">Loading…</p>;
  }
  if (shown.length === 0) {
    return (
      <EmptyState
        heading={COPY.BLOG_EMPTY_HEADING}
        linkHref="/contribute"
        linkLabel="Contribute a review →"
      />
    );
  }
  return (
    <div className="cards">
      {shown.map((e) => (
        <ModelCard
          key={e.slug}
          entry={e}
          // on error the stats block is skipped entirely (null), not left
          // spinning on a placeholder that will never resolve
          stats={error ? null : ratings[e.slug]}
          reveal={reveal}
        />
      ))}
    </div>
  );
}