"use client";

import { useMemo, useState } from "react";
import type { Entry } from "@/lib/content";
import EntryCard from "./EntryCard";

// Tag-filtered list for /models and /blog. Filter chips are derived from the
// tags actually present in the entries, so the UI never offers a tag that
// matches nothing. Each chip cycles neutral -> include -> exclude -> neutral:
// an entry shows when it matches at least one included tag (if any are
// selected) and none of the excluded tags.
export default function EntryList({
  kind,
  entries,
}: {
  kind: "models" | "blog";
  entries: Entry[];
}) {
  const [included, setIncluded] = useState<string[]>([]);
  const [excluded, setExcluded] = useState<string[]>([]);

  const availableTags = useMemo(() => {
    const set = new Set<string>();
    entries.forEach((e) => e.tags?.forEach((t) => set.add(t)));
    return [...set].sort();
  }, [entries]);

  const shown = entries.filter((e) => {
    const tags = e.tags ?? [];
    const includeOk =
      included.length === 0 || included.some((t) => tags.includes(t));
    const excludeOk = !excluded.some((t) => tags.includes(t));
    return includeOk && excludeOk;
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
        <p className="no-matches">No entries match the selected tags.</p>
      ) : (
        <div className="cards">
          {shown.map((e) => (
            <EntryCard key={e.slug} entry={e} kind={kind} />
          ))}
        </div>
      )}
    </>
  );
}