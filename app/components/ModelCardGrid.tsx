"use client";

import type { Entry } from "@/lib/content";
import { useRatings } from "./useRatings";
import ModelCard from "./ModelCard";

/** Home teaser grid: one batch fetch, then a ModelCard per entry. */
export default function ModelCardGrid({
  entries,
  reveal = false,
}: {
  entries: Entry[];
  reveal?: boolean;
}) {
  const { ratings } = useRatings(entries);
  return (
    <div className="cards">
      {entries.map((e) => (
        <ModelCard key={e.slug} entry={e} stats={ratings[e.slug]} reveal={reveal} />
      ))}
    </div>
  );
}