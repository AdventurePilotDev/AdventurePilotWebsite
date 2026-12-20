import SECURITY_HEADERS from "./security-headers.json";

type Env = {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
};

const BASE_HEADERS = SECURITY_HEADERS as Record<string, string>;
const CSP = BASE_HEADERS["content-security-policy"];

function headers(extra?: Record<string, string>): Headers {
  const out = new Headers();
  for (const [name, value] of Object.entries(BASE_HEADERS)) out.set(name, value);
  if (extra) for (const [name, value] of Object.entries(extra)) out.set(name, value);
  return out;
}

function b64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

// Next.js App Router emits inline bootstrap scripts (RSC flight data).
// A strict `script-src 'self'` CSP blocks them, which breaks hydration and
// blanks the page. Keep the CSP strict by hashing each inline script at
// response time and appending the hashes to script-src.
async function cspForHtml(body: string): Promise<string> {
  const re = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g;
  const hashes = new Set<string>();
  let match: RegExpExecArray | null;
  while ((match = re.exec(body)) !== null) {
    const source = match[1];
    if (!source.trim()) continue;
    const digest = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(source)
    );
    hashes.add(`'sha256-${b64(digest)}'`);
  }
  if (hashes.size === 0) return CSP;
  return CSP.replace("script-src 'self'", `script-src 'self' ${[...hashes].join(" ")}`);
}

async function respond(response: Response): Promise<Response> {
  // Preserve the asset response's own headers (content-type, cache-control)
  // and layer the security headers on top.
  const out = new Headers(response.headers);
  for (const [name, value] of Object.entries(BASE_HEADERS)) out.set(name, value);

  const type = out.get("content-type") ?? "";
  if (type.includes("text/html")) {
    const body = await response.text();
    out.set("content-security-policy", await cspForHtml(body));
    // workers.dev ignores `must-revalidate` and can serve stale HTML across
    // deploys; keep HTML uncached at the edge (hashed assets stay cached).
    out.set("cache-control", "no-store");
    return new Response(body, {
      status: response.status,
      statusText: response.statusText,
      headers: out,
    });
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: out,
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      return new Response(JSON.stringify({ ok: true }), {
        headers: headers({ "content-type": "application/json" }),
      });
    }

    // Phase 2 endpoints land here:
    //   POST /api/portal/session  — GitHub OAuth handshake
    //   POST /api/portal/submit   — open a content PR
    //   POST /api/stripe/webhook  — Stripe events

    return respond(await env.ASSETS.fetch(request));
  },
};