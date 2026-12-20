"use client";

import { useState } from "react";

export default function PortalForm() {
  const [type, setType] = useState<"model" | "blog">("model");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/portal/submit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ type, title, body }),
      });
      const data = await res.json();
      if (res.ok) {
        setMsg(`PR opened: ${data.url}`);
      } else if (res.status === 401) {
        setMsg("You need to sign in with GitHub first.");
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
    <form onSubmit={submit} className="portal-form">
      <p className="hero-sub" style={{ marginBottom: 26 }}>
        Submissions open a pull request against the website repo as you. A
        maintainer reviews it before anything ships.
      </p>
      <label>
        Type
        <select value={type} onChange={(e) => setType(e.target.value as "model" | "blog")}>
          <option value="model">Model review</option>
          <option value="blog">Blog post</option>
        </select>
      </label>
      <label>
        Title
        <input value={title} onChange={(e) => setTitle(e.target.value)} required />
      </label>
      <label>
        Body (Markdown)
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={10}
          required
        />
      </label>
      <button className="btn-ink" type="submit" disabled={busy}>
        {busy ? "Submitting…" : "Submit via GitHub"}
      </button>
      {msg && <p className="portal-msg">{msg}</p>}
      <p className="portal-msg">
        Not signed in? <a href="/api/portal/login">Sign in with GitHub</a>
      </p>
    </form>
  );
}