import { useEffect, useState } from "react";

export type RatingStats = {
  total: number;
  avg: {
    lateral: number | null;
    longitudinal: number | null;
    traffic: number | null;
    overall: number | null;
  };
};

/**
 * Batch community-rating lookup for a list of entries: one API call for
 * every slug, keyed by slug. `undefined` = still loading, `null` = the
 * fetch failed (renderers degrade quietly), object = data.
 */
export function useRatings(
  entries: { slug: string }[]
): { ratings: Record<string, RatingStats | null>; error: boolean } {
  const [ratings, setRatings] = useState<
    Record<string, RatingStats | null>
  >({});
  const [error, setError] = useState(false);
  const key = entries.map((e) => e.slug).join(",");

  useEffect(() => {
    const slugs = key ? key.split(",") : [];
    if (slugs.length === 0) return;
    let alive = true;
    fetch(`/api/ratings?slugs=${encodeURIComponent(slugs.join(","))}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then((d: { ratings?: Record<string, RatingStats> }) => {
        if (!alive) return;
        const next: Record<string, RatingStats | null> = {};
        for (const s of slugs) next[s] = d.ratings?.[s] ?? null;
        setRatings(next);
        setError(false);
      })
      .catch(() => {
        if (!alive) return;
        const next: Record<string, RatingStats | null> = {};
        for (const s of slugs) next[s] = null;
        setRatings(next);
        setError(true);
      });
    return () => {
      alive = false;
    };
  }, [key]);

  return { ratings, error };
}