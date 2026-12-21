"use client";

/**
 * Branch install path with a "?" button that opens the install
 * illustrations modal (InstallHelpModal) with this branch's URL
 * pre-filled. Communication is a window custom event so the page can
 * host one modal instead of one per card.
 */
export default function InstallPath({ path }: { path: string }) {
  return (
    <div className="install">
      <code>{path}</code>
      <button
        type="button"
        className="help-dot"
        aria-label="Show install illustrations"
        onClick={() =>
          window.dispatchEvent(new CustomEvent("ap-help", { detail: path }))
        }
      >
        ?
      </button>
    </div>
  );
}