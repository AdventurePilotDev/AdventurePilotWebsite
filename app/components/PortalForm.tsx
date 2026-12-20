"use client";

import { useEffect, useState } from "react";

type Session = { ok: boolean; login?: string };

export default function PortalForm() {
  const [type, setType] = useState<"model" | "blog">("model");
  const [session, setSession] = useState<Session | null>(null);
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [lateral, setLateral] = useState("");
  const [longitudinal, setLongitudinal] = useState("");
  const [traffic, setTraffic] = useState("");
  const [summary, setSummary] = useState("");
  const [body, setBody] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/portal/session")
      .then((r) => r.json())
      .then(setSession)
      .catch(() => setSession({ ok: false }));
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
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
          lateral,
          longitudinal,
          traffic,
          summary,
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

  return (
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

        <label>
          Title
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </label>

        {type === "model" && (
          <>
            <div className="stars" role="radiogroup" aria-label="Star rating">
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
            <label>
              Lateral performance (steering)
              <textarea
                value={lateral}
                onChange={(e) => setLateral(e.target.value)}
                rows={3}
              />
            </label>
            <label>
              Longitudinal performance (acceleration, braking, maintaining
              speed, cut-in performance)
              <textarea
                value={longitudinal}
                onChange={(e) => setLongitudinal(e.target.value)}
                rows={3}
              />
            </label>
            <label>
              Traffic light and stop sign handling
              <textarea
                value={traffic}
                onChange={(e) => setTraffic(e.target.value)}
                rows={3}
              />
            </label>
            <label>
              Summary
              <textarea
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                rows={5}
                required
              />
            </label>
          </>
        )}

        {type === "blog" && (
          <label>
            Body (Markdown)
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={10}
              required
            />
          </label>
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
  );
}