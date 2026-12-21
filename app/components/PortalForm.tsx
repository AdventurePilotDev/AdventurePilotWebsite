"use client";

import { useEffect, useState } from "react";
import MarkdownField from "./MarkdownField";
import ReviewView from "./ReviewView";
import { useSession } from "./useSession";
import { postJson } from "@/lib/postJson";
import { mdToHtml } from "@/lib/review";
import { TAG_POOL } from "@/lib/tags";
import {
  RATING_CATEGORIES,
  overallRating,
  type CategoryRatings,
  type RatingKey,
} from "@/lib/ratings";

// prose sections in review order; the rating categories come from the shared
// list so headings can't drift from the review page or filters
const MODEL_FIELDS: { key: string; label: string; rows: number }[] = [
  ...RATING_CATEGORIES.map((c) => ({ key: c.key, label: c.heading, rows: 3 })),
  { key: "summary", label: "Summary", rows: 5 },
];

export default function PortalForm() {
  const [type, setType] = useState<"model" | "blog">("model");
  const { session, setSession } = useSession();
  const [ratings, setRatings] = useState<Record<RatingKey, number>>({
    lateral: 0,
    longitudinal: 0,
    traffic: 0,
  });
  const [title, setTitle] = useState("");
  const [values, setValues] = useState<Record<string, string>>({});
  const [body, setBody] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [customTag, setCustomTag] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // ?edit=kind/slug opens the form in edit mode: the worker's authorized
  // prefill fetch fills every field, and the submission carries edit through
  // to the same PR flow (slug locked, [portal] edit: PR title)
  const [editTarget, setEditTarget] = useState<{
    kind: "models" | "blog";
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
    setEditTarget({ kind: m[1] as "models" | "blog", slug: m[2] });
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
        const kind = d.kind as "models" | "blog";
        const titleVal = typeof d.title === "string" ? d.title : "";
        setType(kind === "models" ? "model" : "blog");
        setTitle(titleVal);
        setTags(Array.isArray(d.tags) ? (d.tags as string[]) : []);
        if (kind === "models") {
          const sections = (d.sections ?? {}) as Record<string, string>;
          setValues({
            lateral: sections.lateral ?? "",
            longitudinal: sections.longitudinal ?? "",
            traffic: sections.traffic ?? "",
            summary: sections.summary ?? "",
          });
          const r = (d.ratings ?? {}) as Record<string, number | undefined>;
          setRatings({
            lateral: r.lateral ?? 0,
            longitudinal: r.longitudinal ?? 0,
            traffic: r.traffic ?? 0,
          });
        } else {
          setBody(typeof d.body === "string" ? d.body : "");
        }
        setMsg(
          `Editing "${titleVal}" — your changes open a pull request.`
        );
      } catch {
        if (alive) setMsg("Network error.");
      }
    })();
    return () => {
      alive = false;
    };
  }, [editTarget, session?.ok, setSession]);

  function setValue(key: string, v: string) {
    setValues((prev) => ({ ...prev, [key]: v }));
  }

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

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    // native `required` handles the text fields; stars need an explicit
    // guard since they aren't form inputs (tags are optional)
    if (
      type === "model" &&
      RATING_CATEGORIES.some((c) => ratings[c.key] === 0)
    ) {
      setMsg("Please rate all three categories (1-5 stars).");
      return;
    }
    setBusy(true);
    setMsg(null);
    const res = await postJson("/api/portal/submit", {
      type,
      title,
      // the overall is computed from the categories; only the three ints ship
      ...(type === "model" ? { ratings } : {}),
      ...(editTarget ? { edit: editTarget } : {}),
      tags,
      ...values,
      body,
    });
    if (res.ok) {
      const data = res.data as { url?: string } | null;
      setMsg(`PR opened: ${data?.url ?? ""}`);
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

  // preview + overall line: only categories actually rated (nonzero) count
  const ratedCategories: CategoryRatings = {};
  for (const c of RATING_CATEGORIES) {
    if (ratings[c.key] > 0) ratedCategories[c.key] = ratings[c.key];
  }
  const overallVal = overallRating(ratedCategories);

  // preview mirrors the published page: summary block on top, prose sections
  const summaryRatings = RATING_CATEGORIES.filter(
    (c) => ratings[c.key] > 0
  ).map((c) => ({ label: c.label, rating: ratings[c.key] }));

  const modelSections = MODEL_FIELDS.map((f) => ({
    label: f.label,
    md: values[f.key] ?? "",
  }));

  return (
    <div className="portal-grid">
      <div>
        <div className="portal-auth">
          {session === null ? (
            <span className="form-msg">Checking session…</span>
          ) : session.ok ? (
            <span className="form-msg">
              Signed in as <strong>@{session.login}</strong>
              {session.allowlisted === false
                ? " — contributor allowlist required to submit."
                : ""}
            </span>
          ) : (
            <a className="btn-ink" href="/api/portal/login">
              Sign in with GitHub
            </a>
          )}
        </div>

        <form onSubmit={submit} className="portal-form">
          <p className="hero-sub" style={{ marginBottom: 26 }}>
            Submissions open a pull request against the website repo as you. A
            maintainer reviews it before anything ships.
          </p>

          <label>
            Type
            <select
              value={type}
              onChange={(e) => setType(e.target.value as "model" | "blog")}
              disabled={!!editTarget}
            >
              <option value="model">Model review</option>
              <option value="blog">Blog post</option>
            </select>
          </label>

          <label>
            Title
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </label>

          <div className="md-field">
            <span className="md-field-label">Tags</span>
            <select
              value=""
              onChange={(e) => {
                const t = e.target.value;
                if (t) {
                  setTags((prev) => (prev.includes(t) ? prev : [...prev, t]));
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
              <p className="tag-hint">No tags selected — they're optional.</p>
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
              <button type="button" className="btn-chip" onClick={addCustomTag}>
                Add
              </button>
            </div>
          </div>

          {type === "model" && (
            <>
              {MODEL_FIELDS.map((f) => {
                // each category's stars sit directly above its own section
                // editor, so rating and writing stay in one place
                const cat = RATING_CATEGORIES.find((c) => c.key === f.key);
                return (
                  <div className="rating-group" key={f.key}>
                    {cat && (
                      <div
                        className="stars"
                        role="radiogroup"
                        aria-label={`${cat.label} rating`}
                      >
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            type="button"
                            key={n}
                            className={
                              n <= ratings[cat.key] ? "star on" : "star"
                            }
                            onClick={() =>
                              setRatings((prev) => ({ ...prev, [cat.key]: n }))
                            }
                            aria-label={`${n} star${n > 1 ? "s" : ""}`}
                          >
                            ★
                          </button>
                        ))}
                        <span className="star-count">
                          {ratings[cat.key]} / 5
                        </span>
                      </div>
                    )}
                    <MarkdownField
                      label={f.label}
                      value={values[f.key] ?? ""}
                      onChange={(v) => setValue(f.key, v)}
                      rows={f.rows}
                      required
                    />
                  </div>
                );
              })}
              {overallVal !== null && (
                <p className="form-hint">
                  Overall: {overallVal.toFixed(1)} — average of the three
                  categories.
                </p>
              )}
            </>
          )}

          {type === "blog" && (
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
            disabled={!session?.ok || session.allowlisted === false || busy}
          >
            {busy ? "Submitting…" : editTarget ? "Submit edit" : "Submit via GitHub"}
          </button>
          {msg && <p className="form-msg">{msg}</p>}
        </form>
      </div>

      <aside className="preview-panel" aria-label="Live preview">
        <span className="kicker">Preview</span>
        <h2 className="preview-title">{title || "Untitled"}</h2>
        {type === "model" ? (
          <ReviewView
            overall={overallVal}
            categoryRatings={summaryRatings}
            sections={modelSections}
          />
        ) : (
          <div
            className="md-body"
            dangerouslySetInnerHTML={{ __html: mdToHtml(body) }}
          />
        )}
      </aside>
    </div>
  );
}