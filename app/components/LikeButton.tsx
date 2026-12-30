"use client";

import { useEffect, useState } from "react";
import { COPY } from "@/lib/copy";
import { postJson } from "@/lib/postJson";

const C = COPY.BLOG_ENGAGEMENT;

type LikeResponse = { count?: unknown };

/** Anonymous, one-way like with a browser-local repeat-click guard. */
export default function LikeButton({ slug }: { slug: string }) {
  const [count, setCount] = useState<number | null>(null);
  const [liked, setLiked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const storageKey = `adventurepilot:blog-like:${slug}`;

  useEffect(() => {
    let active = true;
    setCount(null);
    setError(null);
    setBusy(false);
    try {
      setLiked(window.localStorage.getItem(storageKey) === "1");
    } catch {
      setLiked(false);
    }

    fetch(`/api/likes?slug=${encodeURIComponent(slug)}`)
      .then((res) =>
        res.ok ? res.json() : Promise.reject(new Error(String(res.status)))
      )
      .then((data: LikeResponse) => {
        if (!active) return;
        if (typeof data.count === "number" && Number.isFinite(data.count)) {
          setCount(Math.max(0, data.count));
        }
        setError(null);
      })
      .catch(() => {
        if (active) setError(C.LOAD_ERROR);
      });

    return () => {
      active = false;
    };
  }, [slug, storageKey]);

  async function like() {
    if (busy || liked) return;
    setBusy(true);
    setError(null);
    const res = await postJson("/api/likes", { slug });
    if (res.ok) {
      const data = res.data as LikeResponse;
      setCount((current) =>
        typeof data.count === "number" && Number.isFinite(data.count)
          ? Math.max(0, data.count)
          : (current ?? 0) + 1
      );
      setLiked(true);
      try {
        window.localStorage.setItem(storageKey, "1");
      } catch {
        // The server count still succeeds when storage is unavailable.
      }
    } else if (res.status === 429) {
      setError(C.RATE_ERROR);
    } else {
      setError(C.LIKE_ERROR);
    }
    setBusy(false);
  }

  return (
    <div className="like-control-wrap">
      <div className="like-control">
        <span className="like-count" aria-live="polite">
          {`${count ?? 0} ${(count ?? 0) === 1 ? C.LIKE_ONE : C.LIKES}`}
        </span>
        <button
          className="like-button"
          type="button"
          aria-pressed={liked}
          disabled={busy || liked}
          onClick={like}
        >
          <svg
            className="like-glyph"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M7 10v11" />
            <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
          </svg>
          <span className="like-label">
            {busy ? C.LIKING : liked ? C.LIKED : C.LIKE}
          </span>
        </button>
      </div>
      {error && (
        <p className="form-msg like-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
