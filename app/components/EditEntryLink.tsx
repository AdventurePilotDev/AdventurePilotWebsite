"use client";

import { OWNER_LOGINS } from "@/lib/owners";
import { useSession } from "./useSession";

/**
 * "edit" chip for entry detail pages, shown only when the signed-in GitHub
 * login is the entry's author or the site owner. This is a hint, not a
 * guard: the worker re-verifies authorization on both the prefill fetch and
 * the edit submission.
 */
export default function EditEntryLink({
  kind,
  slug,
  author,
}: {
  kind: "models" | "blog";
  slug: string;
  author?: string;
}) {
  const { session } = useSession();
  if (!session?.ok || !session.login) return null;
  const allowed =
    session.login === author ||
    (OWNER_LOGINS as readonly string[]).includes(session.login);
  if (!allowed) return null;
  return (
    <a className="btn-chip" href={`/contribute?edit=${kind}/${slug}`}>
      edit
    </a>
  );
}