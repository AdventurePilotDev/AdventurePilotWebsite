"use client";

import { useEffect, useState } from "react";
import MarkdownField from "./MarkdownField";
import Stars from "./Stars";
import { useSession } from "./useSession";
import { postJson } from "@/lib/postJson";
import { mdToHtml } from "@/lib/review";
import { TAG_POOL } from "@/lib/tags";
import type { Entry } from "@/lib/content";
import {
  RATING_CATEGORIES,
  overallRating,
  type CategoryRatings,
  type RatingKey,
} from "@/lib/ratings";

// The portal under the community-ratings paradigm:
//  - rate:    any GitHub user scores one existing model (three categories),
//             instant, one row per account — revise/clear anytime
//  - propose: a new catalog entry goes through the PR flow (maintainer gate)
//  - blog:    prose posts, PR flow (unchanged); portal editing is blog-only
type Mode = "rate" | "propose" | "blog";

/** the shape ModelCard consumes — matches the batch API's per-slug entry */
type Stats = {
  total: number;
  avg: {
    lateral: number | null;
    longitudinal: number | null;
    traffic: number | null;
    overall: number | null;
  };
};

export default function PortalForm({ models }: { models: Entry[] }) {
  const [mode, setMode] = useState<Mode>("rate");
  const { session, setSession } = useSession();
  const [ratings, setRatings] = useState<Record<RatingKey, number>>({
    lateral: 0,
    longitudinal: 0,
    traffic: 0,
  });
  const [rateSlug, setRateSlug] = useState("");
  const [stats, setStats] = useState<Stats | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [body, setBody] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [customTag, setCustomTag] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  // PR url rides alongside the message so it can render as a link
  const [prUrl, setPrUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // ?edit=blog/slug opens the form in edit mode (blog-only under the
  // ratings paradigm); the submission carries edit through the PR flow
  const [editTarget, setEditTarget] = useState<{
    kind: "blog";
    slug: string;
  } | null>(null);

  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get("edit");
    if (!raw) return;
    const m = raw.match(/^(models|blog)\/([a-z0-9-]{1,80})$/);
    if (!m) {
      setMsg("Couldn't load the entry.");
      return;
    }
    if (m[1] === "models") {
      setMsg("Model entries are edited via pull requests.");
      return;
    }
    setEditTarget({ kind: "blog", slug: m[2] });
    setMode("blog");
  }, []);

  // ?rate=slug: pre-select the model; the stats effect prefills the caller's
  // existing rating when present (revise mode)
  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get("rate");
    if (!raw || !/^[a-z0-9-]{1,80}$/.test(raw)) return;
    setMode("rate");
    setRateSlug(raw);
  }, []);

  useEffect(() => {
    if (!editTarget || !session?.ok) return;
    let alive = true;
    (async () => {
      try {
        const res = await fetch(
          `/api/portal/edit?kind=${editTarget.kind}&slug=${editTarget.slug}`
        );
        const d = (await res.json().catch(() => null)) as
          | Record<string, unknown>
          | null;
        if (!alive) return;
        if (res.status === 401) {
          setSession({ ok: false });
          setMsg("Your session expired — sign in with GitHub again.");
          return;
        }
        if (!res.ok || !d?.ok) {
          setMsg(
            res.status === 403
              ? "You can't edit this entry."
              : "Couldn't load the entry."
          );
          return;
        }
        const titleVal = typeof d.title === "string" ? d.title : "";
        setTitle(titleVal);
        setTags(Array.isArray(d.tags) ? (d.tags as string[]) : []);
        setBody(typeof d.body === "string" ? d.body : "");
        setMsg(`Editing "${titleVal}" — your changes open a pull request.`);
      } catch {
        if (alive) setMsg("Network error.");
      }
    })();
    return () => {
      alive = false;
    };
  }, [editTarget, session?.ok, setSession]);

  // rate mode: community stats for the preview, plus the revise prefill —
  // only from the ?rate= deep link, so switching models mid-form never
  // stomps a half-entered rating
  useEffect(() => {
    if (mode !== "rate" || !rateSlug) {
      setStats(null);
      return;
    }
    let alive = true;
    (async () => {
      try {
        const res = await fetch(`/api/ratings?slug=${rateSlug}`);
        const d = (await res.json().catch(() => null)) as
          | {
              ok?: boolean;
              total?: number;
              avg?: {
                lateral?: number | null;
                longitudinal?: number | null;
                traffic?: number | null;
                overall?: number | null;
              };
              mine?: Record<string, number> | null;
            }
          | null;
        if (!alive || !res.ok || !d?.ok) return;
        setStats({
          total: d.total ?? 0,
          avg: {
            lateral: d.avg?.lateral ?? null,
            longitudinal: d.avg?.longitudinal ?? null,
            traffic: d.avg?.traffic ?? null,
            overall: d.avg?.overall ?? null,
          },
        });
        const revising =
          new URLSearchParams(window.location.search).get("rate") === rateSlug;
        if (revising && d.mine) {
          setRatings({
            lateral: d.mine.lateral ?? 0,
            longitudinal: d.mine.longitudinal ?? 0,
            traffic: d.mine.traffic ?? 0,
          });
        }
      } catch {
        /* preview stats are best-effort */
      }
    })();
    return () => {
      alive = false;
    };
  }, [mode, rateSlug]);

  function toggleTag(tag: string) {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  function addCustomTag() {
    const t = customTag.trim().slice(0, 40);
    if (!t) return;
    setTags((prev) =>
      prev.some((x) => x.toLowerCase() === t.toLowerCase()) ? prev : [...prev, t]
    );
    setCustomTag("");
  }

  async function logout() {
    if (busy) return;
    setBusy(true);
    setMsg(null);
    const res = await postJson("/api/portal/logout", {});
    setBusy(false);
    if (res.ok) {
      setSession({ ok: false });
      setMsg("Signed out.");
    } else {
      setMsg("Couldn't sign out. Please try again.");
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setPrUrl(null);

    if (mode === "rate") {
      if (!rateSlug) {
        setMsg("Pick a model first.");
        return;
      }
      // stars aren't form inputs, so they need an explicit guard
      if (RATING_CATEGORIES.some((c) => ratings[c.key] === 0)) {
        setMsg("Please rate all three categories (1-5 stars).");
        return;
      }
      setBusy(true);
      const res = await postJson("/api/ratings", {
        slug: rateSlug,
        ...ratings,
      });
      if (res.ok) {
        setMsg("Rating saved.");
      } else if (res.status === 401) {
        setSession({ ok: false });
        setMsg("Your session expired — sign in with GitHub again.");
      } else if (res.status === 429) {
        setMsg("Slow down — try again in a bit.");
      } else if (res.status === 0) {
        setMsg("Network error.");
      } else {
        const d = res.data as { error?: string } | null;
        setMsg(d?.error ?? "Couldn't save your rating.");
      }
      setBusy(false);
      return;
    }

    // propose / blog / edit: the PR flow
    setBusy(true);
    const res = await postJson("/api/portal/submit", {
      type: mode === "blog" ? "blog" : "model",
      title,
      ...(mode === "propose" ? { description } : {}),
      ...(editTarget ? { edit: editTarget } : {}),
      tags,
      body,
    });
    if (res.ok) {
      const data = res.data as { url?: string } | null;
      setMsg("PR opened:");
      if (data?.url) setPrUrl(data.url);
    } else if (res.status === 401) {
      setSession({ ok: false });
      setMsg("Your session expired — sign in with GitHub again.");
    } else if (res.status === 0) {
      setMsg("Network error.");
    } else {
      const data = res.data as { error?: string } | null;
      setMsg(data?.error ?? "Submission failed.");
    }
    setBusy(false);
  }

  // overall line: only categories actually rated (nonzero) count
  const ratedCategories: CategoryRatings = {};
  for (const c of RATING_CATEGORIES) {
    if (ratings[c.key] > 0) ratedCategories[c.key] = ratings[c.key];
  }
  const overallVal = overallRating(ratedCategories);

  const rateMode = mode === "rate" && !editTarget;
  const needsAllowlist = !rateMode;

  return (
    <div className="portal-grid">
      <div>
        <div className="portal-auth">
          {session === null ? (
            <span className="form-msg">Checking session…</span>
          ) : session.ok ? (
            <div className="row">
              <span className="form-msg">
                Signed in as <strong>@{session.login}</strong>
                {needsAllowlist && session.allowlisted === false
                  ? " — contributor allowlist required to submit."
                  : ""}
              </span>
              <button
                type="button"
                className="btn-chip"
                onClick={logout}
                disabled={busy}
              >
                Sign out
              </button>
            </div>
          ) : (
            <a className="btn-ink" href="/api/portal/login">
              Sign in with GitHub
            </a>
          )}
        </div>

        <form onSubmit={submit} className="portal-form">
          <p className="hero-sub" style={{ marginBottom: 26 }}>
            {rateMode
              ? "Ratings are public and immediate — one per GitHub account. Revise or clear yours anytime."
              : "Submissions open a pull request against the website repo as you. A maintainer reviews it before anything ships."}
          </p>

          <label>
            What would you like to do?
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as Mode)}
              disabled={!!editTarget}
            >
              <option value="rate">Rate a model</option>
              <option value="propose">Add a new model</option>
              <option value="blog">Write a blog post</option>
            </select>
          </label>

          {rateMode && (
            <>
              <label>
                Model
                <select
                  value={rateSlug}
                  onChange={(e) => {
                    if (e.target.value === "__new") {
                      setMode("propose");
                      return;
                    }
                    setRateSlug(e.target.value);
                    setMsg(null);
                  }}
                >
                  <option value="">Pick a model…</option>
                  {models.map((m) => (
                    <option key={m.slug} value={m.slug}>
                      {m.title}
                    </option>
                  ))}
                  <option value="__new">+ Add a new model…</option>
                </select>
              </label>

              {RATING_CATEGORIES.map((c) => (
                <div className="md-field" key={c.key}>
                  <span className="md-field-label">{c.heading}</span>
                  <div
                    className="stars"
                    role="radiogroup"
                    aria-label={`${c.label} rating`}
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        type="button"
                        key={n}
                        className={n <= ratings[c.key] ? "star on" : "star"}
                        onClick={() =>
                          setRatings((prev) => ({ ...prev, [c.key]: n }))
                        }
                        aria-label={`${n} star${n > 1 ? "s" : ""}`}
                      >
                        ★
                      </button>
                    ))}
                    <span className="star-count">{ratings[c.key]} / 5</span>
                  </div>
                </div>
              ))}
              {overallVal !== null && (
                <p className="form-hint">
                  Overall: {overallVal.toFixed(1)} — average of the three
                  categories.
                </p>
              )}
            </>
          )}

          {!rateMode && (
            <label>
              Title
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </label>
          )}

          {mode === "propose" && !editTarget && (
            <label>
              One-line description (optional)
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={140}
              />
            </label>
          )}

          {(mode === "propose" || mode === "blog") && (
            <div className="md-field">
              <span className="md-field-label">Tags</span>
              <select
                value=""
                onChange={(e) => {
                  const t = e.target.value;
                  if (t) {
                    setTags((prev) =>
                      prev.includes(t) ? prev : [...prev, t]
                    );
                    e.target.value = "";
                  }
                }}
              >
                <option value="">Add a tag…</option>
                {TAG_POOL.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              {tags.length > 0 ? (
                <div className="tag-row" aria-label="Selected tags">
                  {tags.map((t) => (
                    <button
                      type="button"
                      key={t}
                      className="tag-chip on"
                      onClick={() => toggleTag(t)}
                      title={`Remove ${t}`}
                    >
                      {t} <span aria-hidden="true">×</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="tag-hint">
                  No tags selected — they're optional.
                </p>
              )}
              <div className="custom-tag-row">
                <input
                  value={customTag}
                  onChange={(e) => setCustomTag(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCustomTag();
                    }
                  }}
                  placeholder="Custom tag…"
                  maxLength={40}
                />
                <button
                  type="button"
                  className="btn-chip"
                  onClick={addCustomTag}
                >
                  Add
                </button>
              </div>
            </div>
          )}

          {mode === "blog" && (
            <MarkdownField
              label="Body (Markdown)"
              value={body}
              onChange={setBody}
              rows={12}
              required
            />
          )}

          <button
            className="btn-ink"
            type="submit"
            disabled={
              !session?.ok ||
              busy ||
              (needsAllowlist && session.allowlisted === false)
            }
          >
            {busy
              ? rateMode
                ? "Saving…"
                : "Submitting…"
              : editTarget
                ? "Submit edit"
                : rateMode
                  ? "Save rating"
                  : "Submit via GitHub"}
          </button>
          {msg && (
            <p className="form-msg">
              {msg}
              {prUrl && (
                <>
                  {" "}
                  <a href={prUrl}>{prUrl}</a>
                </>
              )}
            </p>
          )}
        </form>
      </div>

      <aside className="preview-panel" aria-label="Live preview">
        <span className="kicker">Preview</span>
        {rateMode ? (
          // card-shaped live preview: once the rater picks stars, the block
          // shows THEIR rating (overall + chosen categories) with the
          // community state beneath it; before any selection it shows the
          // community state alone (average + count, or "No ratings yet")
          (() => {
            const rateEntry = models.find((m) => m.slug === rateSlug);
            if (!rateEntry) {
              return <p className="form-msg">Pick a model to preview its card.</p>;
            }
            const userSelected = RATING_CATEGORIES.some(
              (c) => ratings[c.key] > 0
            );
            const community =
              stats && stats.total > 0 && stats.avg.overall !== null
                ? stats
                : null;
            return (
              <div className="card preview-card">
                <h3>{rateEntry.title}</h3>
                <div className="card-ratings">
                  {userSelected ? (
                    <>
                      <div className="review-summary-overall">
                        <Stars value={overallVal ?? 0} />
                        <span className="stars-num">
                          {(overallVal ?? 0).toFixed(1)}
                        </span>
                        <span className="stars-count-note">your rating</span>
                      </div>
                      {RATING_CATEGORIES.filter((c) => ratings[c.key] > 0).map(
                        (c) => (
                          <div className="review-summary-row" key={c.key}>
                            <span className="rs-label">{c.label}</span>
                            <Stars value={ratings[c.key]} size="sm" />
                          </div>
                        )
                      )}
                      {community && (
                        <p className="form-hint">
                          Community: {community.avg.overall!.toFixed(1)} from{" "}
                          {community.total} rating
                          {community.total === 1 ? "" : "s"}
                        </p>
                      )}
                    </>
                  ) : stats === undefined ? (
                    <span className="stars-count-note">…</span>
                  ) : community ? (
                    <>
                      <div className="review-summary-overall">
                        <Stars value={community.avg.overall!} />
                        <span className="stars-num">
                          {community.avg.overall!.toFixed(1)}
                        </span>
                        <span className="stars-count-note">
                          {community.total} rating
                          {community.total === 1 ? "" : "s"}
                        </span>
                      </div>
                      {RATING_CATEGORIES.map((c) => (
                        <div className="review-summary-row" key={c.key}>
                          <span className="rs-label">{c.label}</span>
                          {community.avg[c.key] !== null ? (
                            <Stars value={community.avg[c.key]!} size="sm" />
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
                <span className="meta">
                  MODEL · {rateEntry.date || "—"}
                </span>
              </div>
            );
          })()
        ) : mode === "blog" ? (
          <>
            <h2 className="preview-title">{title || "Untitled"}</h2>
            <div
              className="md-body"
              dangerouslySetInnerHTML={{ __html: mdToHtml(body) }}
            />
          </>
        ) : (
          <>
            <h2 className="preview-title">{title || "Untitled"}</h2>
            {description && <p className="form-msg">{description}</p>}
            {tags.length > 0 && (
              <div className="tag-row">
                {tags.map((t) => (
                  <span className="tag-chip" key={t}>
                    {t}
                  </span>
                ))}
              </div>
            )}
          </>
        )}
      </aside>
    </div>
  );
}