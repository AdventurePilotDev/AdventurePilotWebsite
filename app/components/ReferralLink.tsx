"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * Referral link (getting-started hero line + global footer). One code is
 * picked per page load and shared by every instance on that load; reload or
 * revisit for a new visit. Seeded with the two real comma 4 referral links,
 * both expanding to comma.ai/shop/comma-four?ref=<code>.
 *
 * The href stays "#" until the effect runs so SSR and first paint agree —
 * no hydration mismatch, and the link is inert for no-JS visitors.
 */
const CODES = [
  { id: "VUCSS6J", url: "https://refer.comma.ai/VUCSS6J" },
  { id: "9ET9VC8", url: "https://refer.comma.ai/9ET9VC8" },
];

let picked: string | null = null;
function pickOnce(): string {
  if (!picked) {
    picked = CODES[Math.floor(Math.random() * CODES.length)].url;
  }
  return picked;
}

export default function ReferralLink({
  className,
  title,
  children,
}: {
  className?: string;
  title?: string;
  children: ReactNode;
}) {
  const [href, setHref] = useState<string | null>(null);

  useEffect(() => {
    setHref(pickOnce());
  }, []);

  return (
    <a
      className={className}
      href={href ?? "#"}
      title={title}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  );
}