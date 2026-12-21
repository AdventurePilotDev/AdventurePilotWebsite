"use client";

import { useEffect, useState } from "react";

export type Session = {
  ok: boolean;
  login?: string;
  /** contributor allowlist membership (gates portal submission only) */
  allowlisted?: boolean;
};

/** Shared GitHub session lookup for portal + comments. */
export function useSession() {
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    fetch("/api/portal/session")
      .then((r) => r.json())
      .then(setSession)
      .catch(() => setSession({ ok: false }));
  }, []);

  return { session, setSession };
}