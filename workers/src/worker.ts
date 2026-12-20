import SECURITY_HEADERS from "./security-headers.json";

type Env = {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
};

function harden(response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(
    SECURITY_HEADERS as Record<string, string>
  )) {
    headers.set(name, value);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      return harden(Response.json({ ok: true }));
    }

    // Phase 2 endpoints land here:
    //   POST /api/portal/session  — GitHub OAuth handshake
    //   POST /api/portal/submit   — open a content PR
    //   POST /api/stripe/webhook  — Stripe events

    return harden(await env.ASSETS.fetch(request));
  },
};