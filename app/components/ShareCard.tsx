"use client";

import { useEffect, useState } from "react";
import { COPY } from "@/lib/copy";
import { blogShareLinks } from "@/lib/share";
import { BlueskyLogo, CopyLinkIcon, FacebookLogo, XLogo } from "./BrandIcons";

const C = COPY.BLOG_ENGAGEMENT;

async function copyText(text: string) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  if (typeof document.execCommand !== "function") {
    throw new Error("copy unavailable");
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  textarea.remove();
  if (!copied) throw new Error("copy failed");
}

export default function ShareCard({
  slug,
  title,
}: {
  slug: string;
  title: string;
}) {
  const [links, setLinks] = useState(() => blogShareLinks(slug, title));
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    setLinks(blogShareLinks(slug, title, window.location.origin));
    setStatus(null);
  }, [slug, title]);

  async function copyLink() {
    setStatus(null);
    try {
      await copyText(links.url);
      setStatus(C.COPIED);
    } catch {
      setStatus(C.COPY_ERROR);
    }
  }

  return (
    <div className="share-control-wrap">
      <div className="share-control" role="group" aria-label={C.SHARE}>
        <a
          className="share-action"
          href={links.x}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${C.SHARE} on X`}
          title="Share on X"
        >
          <XLogo />
        </a>
        <a
          className="share-action"
          href={links.facebook}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${C.SHARE} on Facebook`}
          title="Share on Facebook"
        >
          <FacebookLogo />
        </a>
        <a
          className="share-action"
          href={links.bluesky}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${C.SHARE} on Bluesky`}
          title="Share on Bluesky"
        >
          <BlueskyLogo />
        </a>
        <button
          className="share-action copy-link"
          type="button"
          onClick={copyLink}
          aria-label={C.COPY_LINK}
          title={C.COPY_LINK}
        >
          <CopyLinkIcon />
        </button>
      </div>
      <span className="share-status" role="status" aria-live="polite">
        {status}
      </span>
    </div>
  );
}
