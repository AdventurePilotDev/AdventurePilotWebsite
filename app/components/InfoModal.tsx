"use client";

import { useEffect, useState } from "react";
import { COPY } from "@/lib/copy";

/**
 * Clarification modal for the "?" dots (harness wizard + MADS figure).
 * Opens when a WhyDot dispatches "ap-why" with a COPY.GS_WHY key.
 */
export default function InfoModal() {
  const [why, setWhy] = useState<string | null>(null);

  useEffect(() => {
    const onWhy = (e: Event) => setWhy((e as CustomEvent<string>).detail);
    window.addEventListener("ap-why", onWhy);
    return () => window.removeEventListener("ap-why", onWhy);
  }, []);

  useEffect(() => {
    if (!why) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setWhy(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [why]);

  const entry = why ? COPY.GS_WHY[why as keyof typeof COPY.GS_WHY] : null;
  if (!entry) return null;

  return (
    <div className="help-modal" role="dialog" aria-modal="true" aria-label={entry.title}>
      <div className="help-overlay" onClick={() => setWhy(null)} />
      <div className="help-panel info">
        <button
          type="button"
          className="help-close"
          aria-label="Close"
          onClick={() => setWhy(null)}
        >
          ×
        </button>
        <h3>{entry.title}</h3>
        <div className="body">{entry.body}</div>
      </div>
    </div>
  );
}