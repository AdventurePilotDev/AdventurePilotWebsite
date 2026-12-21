export type PostResult = {
  ok: boolean;
  /** HTTP status, or 0 when the request failed before any response */
  status: number;
  data: unknown;
};

/**
 * The one JSON-POST ritual for client components: fetch + content-type +
 * tolerant body parse. Network failures resolve to status 0 instead of
 * throwing; status branching stays at the call sites where it's UI-specific.
 */
export async function postJson(
  url: string,
  body: unknown
): Promise<PostResult> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    let data: unknown = null;
    try {
      data = await res.json();
    } catch {
      /* empty or non-JSON body */
    }
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}