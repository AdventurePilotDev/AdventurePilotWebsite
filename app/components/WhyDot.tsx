"use client";

/**
 * The gold "?" dot that opens a clarification modal (InfoModal). Communication
 * is a window custom event ("ap-why" with the copy key) so the page hosts one
 * modal instead of one per dot — same pattern as InstallPath / "ap-help".
 */
export default function WhyDot({ why, label }: { why: string; label: string }) {
  return (
    <button
      type="button"
      className="help-dot"
      aria-label={label}
      onClick={() =>
        window.dispatchEvent(new CustomEvent("ap-why", { detail: why }))
      }
    >
      ?
    </button>
  );
}