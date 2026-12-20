"use client";

import { useMemo, useState } from "react";
import type { Entry } from "@/lib/content";
import EntryCard from "./EntryCard";

// Tag-filtered list for /models and /blog. Filter chips are derived from the
// tags actually present in the entries, so the UI never offers a tag that
// matches nothing. Multiple selected tags combine with OR.
export default function EntryList({
  kind,
  entries,
}: {
  kind: "models" | "blog";
  entries: Entry[];
}) {
  const [selected, setSelected] = useState<string[]>([]);

  const availableTags = useMemo(() => {
    const set = new Set<string>();
    entries.forEach((e) => e.tags?.forEach((t) => set.add(t)));
    return [...set].sort();
  }, [entries]);

  const shown =
    selected.length === 0
      ? entries
      : entries.filter((e) => e.tags?.some((t) => selected.includes(t)));

  function toggle(tag: string) {
    setSelected((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  return (
    <>
      {availableTags.length > 0 && (
        <div className="tag-filter" role="group" aria-label="Filter by tag">
          <span className="tag-filter-label">Filter</span>
          {availableTags.map((t) => (
            <button
              key={t}
              type="button"
              className={selected.includes(t) ? "tag-chip on" : "tag-chip"}
              aria-pressed={selected.includes(t)}
              onClick={() => toggle(t)}
            >
              {t}
            </button>
          ))}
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