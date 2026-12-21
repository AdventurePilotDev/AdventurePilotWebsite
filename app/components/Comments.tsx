"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { COPY } from "@/lib/copy";
import { COMMENT_MAX } from "@/lib/comments";
import { OWNER_LOGINS } from "@/lib/owners";
import Byline from "./Byline";
import { useSession } from "./useSession";

type Comment = {
  id: number;
  author: string;
  body: string;
  created: number;
  state: "published" | "hidden";
};

/**
 * Note board under model/blog entries. Plain-text comments (React text
 * nodes — no HTML/markdown surface), GitHub-authenticated posting, owner
 * moderation via soft-hide. Reuses house UI: .byline rows, .tag-1 count
 * chip, .blog-empty empty state, .btn-ink/.btn-chip, .form-msg feedback.
 */
export default function Comments({
  kind,
  slug,
}: {
  kind: "models" | "blog";
  slug: string;
}) {
  const C = COPY.COMMENTS;
  const path = kind === "models" ? `/models/${slug}` : `/blog/${slug}`;
  const signInHref = `/api/portal/login?next=${encodeURIComponent(path)}`;

  const { session, setSession } = useSession();
  const [comments, setComments] = useState<Comment[] | null>(null);
  const [total, setTotal] = useState(0);
  const [loadErr, setLoadErr] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  // owner-only: id of the comment the undo toast refers to
  const [undoId, setUndoId] = useState<number | null>(null);
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isOwner =
    !!session?.login &&
    (OWNER_LOGINS as readonly string[]).includes(session.login);

  const load = useCallback(() => {
    fetch(
      `/api/comments?kind=${kind}&slug=${encodeURIComponent(slug)}${
        isOwner ? "&all=1" : ""
      }`
    )
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d) => {
        setComments(d.comments ?? []);
        setTotal(d.total ?? 0);
        setLoadErr(false);
      })
      .catch(() => {
        setComments([]);
        setLoadErr(true);
      });
  }, [kind, slug, isOwner]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(
    () => () => {
      if (undoTimer.current) clearTimeout(undoTimer.current);
    },
    []
  );

  async function post() {
    const body = draft.trim();
    if (!body || busy) return;
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind, slug, body }),
      });
      if (res.ok) {
        setDraft("");
        load();
        return;
      }
      if (res.status === 401) {
        setSession({ ok: false });
        setErr(C.ERR_AUTH);
        return;
      }
      setErr(res.status === 429 ? C.ERR_RATE : C.ERR_POST);
    } catch {
      setErr(C.ERR_POST);
    } finally {
      setBusy(false);
    }
  }

  async function setState(id: number, state: "hidden" | "published") {
    const res = await fetch(
      state === "hidden" ? "/api/comments/hide" : "/api/comments/restore",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind, slug, id }),
      }
    );
    return res.ok;
  }

  async function hide(id: number) {
    if (!(await setState(id, "hidden"))) return;
    load();
    // transient undo affordance right at the moment of the slip
    if (undoTimer.current) clearTimeout(undoTimer.current);
    setUndoId(id);
    undoTimer.current = setTimeout(() => setUndoId(null), 6000);
  }

  async function restore(id: number) {
    if (!(await setState(id, "published"))) return;
    if (undoTimer.current) clearTimeout(undoTimer.current);
    setUndoId(null);
    load();
  }

  return (
    <section className="comments" aria-label="Comments">
      <div className="comments-head">
        <span className="kicker">{C.HEADING}</span>
        {comments !== null && total > 0 && (
          <span className="tag-1 comment-count">
            {total} {total === 1 ? C.NOTE : C.NOTES}
          </span>
        )}
      </div>

      {loadErr && <p className="form-msg">{C.ERR_LOAD}</p>}

      {comments?.map((c) => (
        <article
          className={c.state === "hidden" ? "comment comment-hidden" : "comment"}
          key={c.id}
        >
          <div className="comment-head">
            <Byline author={c.author} date={new Date(c.created)} prefix="" />
            {isOwner && c.state === "hidden" && (
              <span className="chip-muted">{C.HIDDEN}</span>
            )}
            {isOwner && (
              <button
                type="button"
                className="btn-chip"
                onClick={() =>
                  c.state === "hidden" ? restore(c.id) : hide(c.id)
                }
              >
                {c.state === "hidden" ? C.RESTORE : C.HIDE}
              </button>
            )}
          </div>
          <div className="comment-body">{c.body}</div>
        </article>
      ))}

      {undoId !== null && (
        <p className="form-msg">
          {C.TOAST_HIDDEN}{" "}
          <button
            type="button"
            className="msg-action"
            onClick={() => restore(undoId)}
          >
            {C.UNDO}
          </button>
        </p>
      )}

      {comments !== null && comments.length === 0 && !loadErr && (
        <div className="blog-empty comments-empty">
          <span className="diamond-lg" />
          <p>{C.EMPTY}</p>
          {!session?.ok && (
            <a className="btn-ink" href={signInHref}>
              {C.SIGN_IN}
            </a>
          )}
        </div>
      )}

      {session?.ok && (
        <div className="comment-form">
          <textarea
            value={draft}
            rows={4}
            maxLength={COMMENT_MAX}
            placeholder={C.PLACEHOLDER}
            onChange={(e) => setDraft(e.target.value)}
          />
          <div className="row">
            <button
              type="button"
              className="btn-ink"
              disabled={busy}
              onClick={post}
            >
              {C.POST}
            </button>
            <span className="form-hint">
              {COMMENT_MAX - draft.length}{" "}
              {COMMENT_MAX - draft.length === 1
                ? C.REMAINING_ONE
                : C.REMAINING}
            </span>
          </div>
          {err && <p className="form-msg">{err}</p>}
        </div>
      )}

      {!session?.ok && comments !== null && comments.length > 0 && (
        <a className="btn-ink" href={signInHref}>
          {C.SIGN_IN}
        </a>
      )}
    </section>
  );
}