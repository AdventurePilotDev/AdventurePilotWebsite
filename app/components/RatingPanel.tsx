"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "./useSession";
import { postJson } from "@/lib/postJson";
import Stars from "./Stars";
import { RATING_CATEGORIES } from "@/lib/ratings";

type Mine = { lateral: number; longitudinal: number; traffic: number };
type Stats = {
  total: number;
  avg: {
    lateral: number | null;
    longitudinal: number | null;
    traffic: number | null;
    overall: number | null;
  };
  mine?: Mine | null;
};

/**
 * Community ratings board on model pages: aggregate stars (overall +
 * per-category), the rater count, and the signed-in caller's own rating
 * with revise/clear affordances. Ratings are open to any GitHub user —
 * no allowlist here (the worker enforces guards).
 */
export default function RatingPanel({ slug }: { slug: string }) {
  const { session, setSession } = useSession();
  const [stats, setStats] = useState<Stats | null>(null);
  const [err, setErr] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    fetch(`/api/ratings?slug=${encodeURIComponent(slug)}`)
      .then((r) =>
        r.ok ? r.json() : Promise.reject(new Error(String(r.status)))
      )
      .then((d: Stats) => {
        setStats(d);
        setErr(false);
      })
      .catch(() => setErr(true));
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  async function clear() {
    setBusy(true);
    setMsg(null);
    const res = await postJson("/api/ratings/clear", { slug });
    setBusy(false);
    if (res.ok) {
      setMsg("Rating cleared.");
      load();
    } else if (res.status === 401) {
      setSession({ ok: false });
      setMsg("Your session expired — sign in with GitHub again.");
    } else {
      setMsg("Couldn't clear — try again.");
    }
  }

  if (err) return <p className="form-msg">Couldn't load ratings.</p>;
  if (!stats) return <p className="form-msg">Loading ratings…</p>;

  const rateHref = `/contribute?rate=${slug}`;
  const signInHref = `/api/portal/login?next=${encodeURIComponent(
    `/models/${slug}`
  )}`;
  const mineOverall = stats.mine
    ? (stats.mine.lateral + stats.mine.longitudinal + stats.mine.traffic) / 3
    : null;

  return (
    <div className="review-summary">
      {stats.total > 0 && stats.avg.overall !== null ? (
        <div className="review-summary-overall">
          <Stars value={stats.avg.overall} />
          <span className="stars-num">{stats.avg.overall.toFixed(1)}</span>
          <span className="stars-count-note">
            {stats.total} rating{stats.total === 1 ? "" : "s"}
          </span>
        </div>
      ) : (
        <p className="form-msg">No ratings yet.</p>
      )}
      {RATING_CATEGORIES.map((c) => {
        const v = stats.avg[c.key];
        return (
          <div className="review-summary-row" key={c.key}>
            <span className="rs-label">{c.label}</span>
            {v !== null ? (
              <Stars value={v} size="sm" />
            ) : (
              <span className="stars-count-note">—</span>
            )}
          </div>
        );
      })}

      {session === null ? null : session.ok ? (
        stats.mine && mineOverall !== null ? (
          <div className="ratings-mine">
            <span className="rs-label">Your rating</span>
            <Stars value={mineOverall} size="sm" />
            <a className="btn-chip" href={rateHref}>
              revise
            </a>
            <button
              type="button"
              className="btn-chip"
              onClick={clear}
              disabled={busy}
            >
              {busy ? "Clearing…" : "clear"}
            </button>
          </div>
        ) : (
          // primary CTAs wear btn-ink like the comment board's sign-in;
          // revise/clear stay chips (secondary micro-actions)
          <a className="btn-ink" href={rateHref}>
            Rate this model
          </a>
        )
      ) : (
        <a className="btn-ink" href={signInHref}>
          Sign in with GitHub to rate
        </a>
      )}
      {msg && <p className="form-msg">{msg}</p>}
    </div>
  );
}