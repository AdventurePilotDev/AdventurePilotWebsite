"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Entry } from "@/lib/content";
import { RATING_CATEGORIES, type RatingKey } from "@/lib/ratings";
import EntryCard from "./EntryCard";
import ModelCard from "./ModelCard";
import { useRatings } from "./useRatings";

// Unified filter toolbar (prototype option A, owner-approved 2026-12-22):
// one row — [Rating ▾] [Tags ▾] [Clear all] — popovers hold the controls,
// one open at a time, any tap outside dismisses, Escape closes. Tags use
// inline-control pills (red ✕ exclude / green ✓ include, always visible;
// owner design 2026-12-22); rating filters are minimums against community
// averages. A live count sits above the cards. Models get both popovers;
// blog gets Tags only.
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
  const [openPop, setOpenPop] = useState<"rating" | "tags" | null>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);

  // community scores: one batch call for the whole list (models only)
  const { ratings: ratingStats } = useRatings(
    kind === "models" ? entries : []
  );

  const availableTags = useMemo(() => {
    const set = new Set<string>();
    entries.forEach((e) => e.tags?.forEach((t) => set.add(t)));
    return [...set].sort();
  }, [entries]);

  // tap-away + Escape dismissal, matching the prototype's behavior
  useEffect(() => {
    if (!openPop) return;
    const onDocClick = (e: MouseEvent) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target as Node)) {
        setOpenPop(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenPop(null);
    };
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [openPop]);

  const ratingActive = RATING_CATEGORIES.some((c) => minRatings[c.key]);

  const shown = entries.filter((e) => {
    const tags = e.tags ?? [];
    const includeOk =
      included.length === 0 || included.some((t) => tags.includes(t));
    const excludeOk = !excluded.some((t) => tags.includes(t));
    // threshold runs against the community average; a category with no
    // ratings doesn't match a set filter
    const ratingsOk = RATING_CATEGORIES.every((c) => {
      const min = minRatings[c.key];
      if (!min) return true;
      const v = ratingStats[e.slug]?.avg?.[c.key];
      return typeof v === "number" && v >= min;
    });
    return includeOk && excludeOk && ratingsOk;
  });

  // pill actions toggle; include/exclude are mutually exclusive; the label
  // tap clears an active pill back to neutral
  function toggleInclude(tag: string) {
    setIncluded((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
    setExcluded((prev) => prev.filter((t) => t !== tag));
  }

  function toggleExclude(tag: string) {
    setExcluded((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
    setIncluded((prev) => prev.filter((t) => t !== tag));
  }

  function clearTag(tag: string) {
    setIncluded((prev) => prev.filter((t) => t !== tag));
    setExcluded((prev) => prev.filter((t) => t !== tag));
  }

  function clearAll() {
    setIncluded([]);
    setExcluded([]);
    setMinRatings({});
  }

  const filterActive =
    included.length > 0 || excluded.length > 0 || ratingActive;
  const noun =
    kind === "models"
      ? shown.length === 1
        ? "model"
        : "models"
      : shown.length === 1
        ? "post"
        : "posts";

  return (
    <>
      <div
        className="filter-toolbar"
        role="group"
        aria-label="Filter entries"
        ref={toolbarRef}
      >
        {kind === "models" && (
          <div className="filter-pop-wrap">
            <button
              type="button"
              className="btn-chip"
              aria-expanded={openPop === "rating"}
              onClick={() =>
                setOpenPop(openPop === "rating" ? null : "rating")
              }
            >
              Rating ▾
            </button>
            {openPop === "rating" && (
              <div className="filter-pop" aria-label="Minimum rating">
                {RATING_CATEGORIES.map((c) => (
                  <div className="filter-pop-row" key={c.key}>
                    <span className="tag-filter-label">{c.label}</span>
                    <select
                      className="filter-select"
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
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {availableTags.length > 0 && (
          <div className="filter-pop-wrap">
            <button
              type="button"
              className="btn-chip"
              aria-expanded={openPop === "tags"}
              onClick={() =>
                setOpenPop(openPop === "tags" ? null : "tags")
              }
            >
              Tags ▾
            </button>
            {openPop === "tags" && (
              <div className="filter-pop" aria-label="Filter by tag">
                <div className="tag-pop-list">
                  {availableTags.map((t) => {
                    const inc = included.includes(t);
                    const exc = excluded.includes(t);
                    return (
                      <span
                        className={
                          inc ? "tag-pill on" : exc ? "tag-pill off" : "tag-pill"
                        }
                        key={t}
                      >
                        <button
                          type="button"
                          className="pill-label"
                          aria-pressed={inc || exc}
                          onClick={() => clearTag(t)}
                        >
                          {t}
                        </button>
                        <button
                          type="button"
                          className="pill-act pill-x"
                          aria-pressed={exc}
                          aria-label={`Exclude ${t}`}
                          onClick={() => toggleExclude(t)}
                        >
                          ✕
                        </button>
                        <button
                          type="button"
                          className="pill-act pill-check"
                          aria-pressed={inc}
                          aria-label={`Include ${t}`}
                          onClick={() => toggleInclude(t)}
                        >
                          ✓
                        </button>
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {filterActive && (
          <button type="button" className="tag-clear" onClick={clearAll}>
            Clear all
          </button>
        )}
      </div>

      <p className="count-line">
        {shown.length} {noun}
      </p>

      {shown.length === 0 ? (
        <p className="no-matches">No entries match the filters.</p>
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