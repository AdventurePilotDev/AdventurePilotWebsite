"use client";

import { useEffect, useState } from "react";
import MarkdownField from "./MarkdownField";
import ReviewView from "./ReviewView";
import { mdToHtml } from "@/lib/review";
import { TAG_POOL } from "@/lib/tags";

type Session = { ok: boolean; login?: string };

const MODEL_FIELDS = [
  { key: "lateral", label: "Lateral performance (steering)", rows: 3 },
  {
    key: "longitudinal",
    label:
      "Longitudinal performance (acceleration, braking, maintaining speed, cut-in performance)",
    rows: 3,
  },
  { key: "traffic", label: "Traffic light and stop sign handling", rows: 3 },
  { key: "summary", label: "Summary", rows: 5 },
] as const;

export default function PortalForm() {
  const [type, setType] = useState<"model" | "blog">("model");
  const [session, setSession] = useState<Session | null>(null);
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [values, setValues] = useState<Record<string, string>>({});
  const [body, setBody] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [customTag, setCustomTag] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/portal/session")
      .then((r) => r.json())
      .then(setSession)
      .catch(() => setSession({ ok: false }));
  }, []);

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
    // native `required` handles the text fields; stars and tags need
    // explicit guards since they aren't form inputs
    if (type === "model" && rating === 0) {
      setMsg("Please set an overall rating (1-5 stars).");
      return;
    }
    if (tags.length === 0) {
      setMsg("Please add at least one tag.");
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/portal/submit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          type,
          title,
          rating,
          tags,
          ...values,
          body,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setMsg(`PR opened: ${data.url}`);
      } else if (res.status === 401) {
        setSession({ ok: false });
        setMsg("Your session expired — sign in with GitHub again.");
      } else {
        setMsg(data.error ?? "Submission failed.");
      }
    } catch {
      setMsg("Network error.");
    } finally {
      setBusy(false);
    }
  }

  const modelSections = MODEL_FIELDS.map((f) => ({
    label: f.label,
    md: values[f.key] ?? "",
  }));

  return (
    <div className="portal-grid">
      <div>
        <div className="portal-auth">
          {session === null ? (
            <span className="portal-msg">Checking session…</span>
          ) : session.ok ? (
            <span className="portal-msg">
              Signed in as <strong>@{session.login}</strong>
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
            >
              <option value="model">Model review</option>
              <option value="blog">Blog post</option>
            </select>
          </label>

          {type === "model" && (
            <div className="md-field">
              <span className="md-field-label">Overall Rating</span>
              <div className="stars" role="radiogroup" aria-label="Overall rating">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    type="button"
                    key={n}
                    className={n <= rating ? "star on" : "star"}
                    onClick={() => setRating(n)}
                    aria-label={`${n} star${n > 1 ? "s" : ""}`}
                  >
                    ★
                  </button>
                ))}
                <span className="star-count">{rating} / 5</span>
              </div>
            </div>
          )}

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
              <p className="tag-hint">
                No tags selected — at least one is required.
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
              <button type="button" onClick={addCustomTag}>
                Add
              </button>
            </div>
          </div>

          {type === "model" && (
            <>
              {MODEL_FIELDS.map((f) => (
                <MarkdownField
                  key={f.key}
                  label={f.label}
                  value={values[f.key] ?? ""}
                  onChange={(v) => setValue(f.key, v)}
                  rows={f.rows}
                  required
                />
              ))}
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
            disabled={!session?.ok || busy}
          >
            {busy ? "Submitting…" : "Submit via GitHub"}
          </button>
          {msg && <p className="portal-msg">{msg}</p>}
        </form>
      </div>

      <aside className="preview-panel" aria-label="Live preview">
        <span className="kicker">Preview</span>
        <h2 className="preview-title">{title || "Untitled"}</h2>
        {type === "model" ? (
          <ReviewView rating={rating} sections={modelSections} />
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