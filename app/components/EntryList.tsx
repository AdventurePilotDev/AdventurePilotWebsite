"use client";

import { useMemo, useState } from "react";
import type { Entry } from "@/lib/content";
import { RATING_CATEGORIES, type RatingKey } from "@/lib/ratings";
import EntryCard from "./EntryCard";
import ModelCard from "./ModelCard";
import { useRatings } from "./useRatings";

// Tag-filtered list for /models and /blog. Filter chips are derived from the
// tags actually present in the entries, so the UI never offers a tag that
// matches nothing. Each chip cycles neutral -> include -> exclude -> neutral:
// an entry shows when it matches at least one included tag (if any are
// selected) and none of the excluded tags.
//
// Models additionally get a per-category minimum-rating filter ("filter by
// what I care about most"): an entry passes when its rating meets every
// chosen threshold; entries without a category rating don't match a set
// filter. State is ephemeral in v1 (no shareable URLs).
export default function EntryList({
  kind,
  entries,
}: {
  kind: "models" | "blog";
  entries: Entry[];
}) {
  const [included, setIncluded] = useState<string[]>([]);
  const [excluded, setExcluded] = useState<string[]>([]);
  const [minRatings, setMinRatings] = useState<
    Partial<Record<RatingKey, number>>
  >({});

  // community scores: one batch call for the whole list (models only)
  const { ratings: ratingStats } = useRatings(kind === "models" ? entries : []);

  const availableTags = useMemo(() => {
    const set = new Set<string>();
    entries.forEach((e) => e.tags?.forEach((t) => set.add(t)));
    return [...set].sort();
  }, [entries]);

  const ratingActive = RATING_CATEGORIES.some((c) => minRatings[c.key]);

  const shown = entries.filter((e) => {
    const tags = e.tags ?? [];
    const includeOk =
      included.length === 0 || included.some((t) => tags.includes(t));
    const excludeOk = !excluded.some((t) => tags.includes(t));
    // threshold runs against the community average; a category with no
    // ratings doesn't match a set filter (same rule as before hydration)
    const ratingsOk = RATING_CATEGORIES.every((c) => {
      const min = minRatings[c.key];
      if (!min) return true;
      const v = ratingStats[e.slug]?.avg?.[c.key];
      return typeof v === "number" && v >= min;
    });
    return includeOk && excludeOk && ratingsOk;
  });

  function cycle(tag: string) {
    if (included.includes(tag)) {
      // include -> exclude
      setIncluded((prev) => prev.filter((t) => t !== tag));
      setExcluded((prev) => [...prev, tag]);
    } else if (excluded.includes(tag)) {
      // exclude -> off
      setExcluded((prev) => prev.filter((t) => t !== tag));
    } else {
      setIncluded((prev) => [...prev, tag]);
    }
  }

  const filterActive = included.length > 0 || excluded.length > 0;

  return (
    <>
      {kind === "models" && (
        <div className="rating-filter" role="group" aria-label="Filter by rating">
          <span className="tag-filter-label">Rate</span>
          {RATING_CATEGORIES.map((c) => (
            <label className="rating-filter-item" key={c.key}>
              {c.label}
              <select
                value={minRatings[c.key] ?? 0}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setMinRatings((prev) => {
                    const next = { ...prev };
                    if (v === 0) delete next[c.key];
                    else next[c.key] = v;
                    return next;
                  });
                }}
                aria-label={`Minimum ${c.label.toLowerCase()} rating`}
              >
                <option value={0}>Any</option>
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    ★{n}+
                  </option>
                ))}
              </select>
            </label>
          ))}
          {ratingActive && (
            <button
              type="button"
              className="tag-clear"
              onClick={() => setMinRatings({})}
            >
              Clear
            </button>
          )}
        </div>
      )}
      {availableTags.length > 0 && (
        <div className="tag-filter" role="group" aria-label="Filter by tag">
          <span className="tag-filter-label">Filter</span>
          {availableTags.map((t) => (
            <button
              key={t}
              type="button"
              className={
                included.includes(t)
                  ? "tag-chip on"
                  : excluded.includes(t)
                    ? "tag-chip off"
                    : "tag-chip"
              }
              aria-pressed={included.includes(t)}
              aria-label={
                included.includes(t)
                  ? `${t} (included — click to exclude)`
                  : excluded.includes(t)
                    ? `${t} (excluded — click to clear)`
                    : `${t} (click to include)`
              }
              title={
                included.includes(t)
                  ? "Click to exclude"
                  : excluded.includes(t)
                    ? "Click to clear"
                    : "Click to include"
              }
              onClick={() => cycle(t)}
            >
              {t}
            </button>
          ))}
          {filterActive && (
            <button
              type="button"
              className="tag-clear"
              onClick={() => {
                setIncluded([]);
                setExcluded([]);
              }}
            >
              Clear
            </button>
          )}
        </div>
      )}
      {shown.length === 0 ? (
        <p className="no-matches">
          {ratingActive
            ? "No entries meet the rating filters."
            : "No entries match the selected tags."}
        </p>
      ) : (
        <div className="cards">
          {shown.map((e) =>
            kind === "models" ? (
              <ModelCard
                key={e.slug}
                entry={e}
                stats={ratingStats[e.slug]}
              />
            ) : (
              <EntryCard key={e.slug} entry={e} kind={kind} />
            )
          )}
        </div>
      )}
    </>
  );
}