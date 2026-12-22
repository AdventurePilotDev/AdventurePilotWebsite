import SECURITY_HEADERS from "./security-headers.json";
import { OWNER_LOGINS } from "../../lib/owners";
import { COMMENT_MAX } from "../../lib/comments";
import { clampRating } from "../../lib/ratings";
import { parseMdx, renderFrontmatter, renderMdx } from "./frontmatter";

type Env = {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
  RATE_LIMIT_DO?: DODoBinding;
  COMMENTS_DO?: DODoBinding;
  RATINGS_DO?: DODoBinding;
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
  OAUTH_REDIRECT?: string;
};

const BASE_HEADERS = SECURITY_HEADERS as Record<string, string>;
const CSP = BASE_HEADERS["content-security-policy"];

const REPO = "AdventurePilotDev/AdventurePilotWebsite";
const ALLOWLIST_URL = `https://raw.githubusercontent.com/${REPO}/main/contributors.json`;

/* ---------- helpers ---------- */

function parseCookies(header: string | null): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of (header ?? "").split(";")) {
    const [k, ...v] = part.split("=");
    if (!k) continue;
    try {
      out[k.trim()] = decodeURIComponent(v.join("=").trim());
    } catch {
      // malformed percent-encoding in a client-supplied cookie: skip it
      // rather than 500ing the whole request
    }
  }
  return out;
}

function b64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "entry";
}

async function gh(
  path: string,
  token: string,
  init?: { method?: string; body?: unknown }
): Promise<Response> {
  return fetch(`https://api.github.com${path}`, {
    method: init?.method ?? "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "adventurepilot-website",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
    },
    body: init?.body ? JSON.stringify(init.body) : undefined,
  });
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json",
      "x-content-type-options": "nosniff",
    },
  });
}

/* ---------- shared auth / guard helpers ---------- */

async function isAllowlisted(login: string): Promise<boolean> {
  try {
    const list = await (await fetch(ALLOWLIST_URL)).json();
    const allow = Array.isArray(list.contributors) ? list.contributors : [];
    return allow.includes(login);
  } catch {
    /* no allowlist file yet: deny */
    return false;
  }
}

function isOwnerLogin(login: string | null | undefined): boolean {
  return !!login && (OWNER_LOGINS as readonly string[]).includes(login);
}

/** GitHub login behind the portal_token cookie, or null.
 *
 *  The /user round trip is the slowest link in every authenticated
 *  request (it gates /api/portal/session and both read endpoints), and
 *  the mapping is stable for the token's lifetime — so a short-TTL
 *  per-isolate map removes nearly all of them. Isolates are ephemeral
 *  and never shared; this is a latency optimization, never a
 *  correctness store. Only successful lookups are cached: a GitHub blip
 *  must not pin a visitor to "logged out" for the TTL. */
const LOGIN_CACHE_TTL_MS = 10 * 60_000;
const LOGIN_CACHE_MAX = 500;
const loginCache = new Map<string, { login: string; exp: number }>();

async function loginFromRequest(request: Request): Promise<string | null> {
  const token = parseCookies(request.headers.get("cookie")).portal_token;
  if (!token) return null;
  const now = Date.now();
  const hit = loginCache.get(token);
  if (hit && hit.exp > now) return hit.login;
  const me = (await (await gh("/user", token)).json()) as { login?: string };
  if (me.login) {
    if (loginCache.size >= LOGIN_CACHE_MAX) loginCache.clear();
    loginCache.set(token, { login: me.login, exp: now + LOGIN_CACHE_TTL_MS });
  }
  return me.login ?? null;
}

/**
 * CSRF guard for state-changing endpoints. SameSite=Lax already blocks
 * cross-site POSTs; this is the server-side belt-and-braces: an Origin
 * header must match the serving host, otherwise require Sec-Fetch-Site.
 */
function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      return new URL(origin).host === request.headers.get("host");
    } catch {
      return false;
    }
  }
  return request.headers.get("sec-fetch-site") === "same-origin";
}

/* ---------- CSP for Next inline scripts ---------- */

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

/* ---------- contributor portal ---------- */

// post-login landing page; strict same-origin path only (kills //evil.com
// and /\evil.com open-redirect variants)
const NEXT_RE = /^\/[^\/\\]/;
function safeNext(raw: string | null): string {
  if (!raw || raw.length > 200 || !NEXT_RE.test(raw)) return "";
  return raw;
}

async function portalLogin(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  if (!env.GITHUB_CLIENT_ID) return json({ ok: false, error: "OAuth not configured" }, 500);
  // next rides inside the single-use state cookie so it can't be swapped
  // mid-flow; re-validated at the callback
  const next = safeNext(url.searchParams.get("next"));
  const state = crypto.randomUUID();
  const stateCookie = `${state}.${encodeURIComponent(next)}`;
  const redirect = env.OAUTH_REDIRECT ?? `${url.origin}/api/portal/callback`;
  const auth = new URL("https://github.com/login/oauth/authorize");
  auth.searchParams.set("client_id", env.GITHUB_CLIENT_ID);
  auth.searchParams.set("redirect_uri", redirect);
  auth.searchParams.set("scope", "public_repo");
  auth.searchParams.set("state", state);
  return new Response(null, {
    status: 302,
    headers: {
      Location: auth.toString(),
      "Set-Cookie": `portal_state=${stateCookie}; HttpOnly; Secure; SameSite=Lax; Max-Age=600; Path=/`,
    },
  });
}

// the state cookie is single-use: every callback response clears it, so a
// captured code+state pair can't be replayed within the 10-minute window
const CLEAR_STATE_COOKIE =
  "portal_state=; HttpOnly; Secure; SameSite=Lax; Max-Age=0; Path=/";

type CallbackInit = {
  status?: number;
  statusText?: string;
  headers?: HeadersInit;
  body?: BodyInit | null;
};

function callbackResponse(init: CallbackInit): Response {
  const headers = new Headers(init.headers);
  headers.append("set-cookie", CLEAR_STATE_COOKIE);
  return new Response(init.body ?? null, {
    status: init.status,
    statusText: init.statusText,
    headers,
  });
}

async function portalCallback(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookies = parseCookies(request.headers.get("cookie"));
  const cookieState = cookies.portal_state ?? "";
  const dot = cookieState.indexOf(".");
  const cookieUuid = dot === -1 ? cookieState : cookieState.slice(0, dot);
  let cookieNext = "";
  if (dot !== -1) {
    try {
      cookieNext = decodeURIComponent(cookieState.slice(dot + 1));
    } catch {
      cookieNext = "";
    }
  }
  if (!code || !state || state !== cookieUuid) {
    return callbackResponse(
      json({ ok: false, error: "OAuth state mismatch" }, 400)
    );
  }
  const tokRes = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: env.OAUTH_REDIRECT ?? `${url.origin}/api/portal/callback`,
    }),
  });
  const tok = (await tokRes.json()) as { access_token?: string };
  if (!tok.access_token)
    return callbackResponse(
      json({ ok: false, error: "Token exchange failed" }, 400)
    );

  const me = (await (await gh("/user", tok.access_token)).json()) as { login?: string };
  if (!me.login)
    return callbackResponse(
      json({ ok: false, error: "GitHub user lookup failed" }, 400)
    );

  // NOTE: the contributor allowlist is enforced at /api/portal/submit, not
  // here — commenting is open to any GitHub user, submission stays
  // allowlist-only.
  return callbackResponse({
    status: 302,
    headers: {
      Location: safeNext(cookieNext) || "/contribute",
      "Set-Cookie": `portal_token=${tok.access_token}; HttpOnly; Secure; SameSite=Lax; Max-Age=3600; Path=/`,
    },
  });
}

type SubmitInput = {
  type?: string;
  title?: string;
  /** blog post body */
  body?: string;
  /** model proposal: optional one-line description */
  description?: string;
  tags?: unknown;
  /** present when the form was opened via ?edit=kind/slug */
  edit?: { kind?: string; slug?: string };
};

/* ---------- shared portal plumbing ---------- */

/** fork (create if missing); error response on failure, null on success */
async function ensureFork(
  login: string,
  token: string
): Promise<Response | null> {
  let fork = await gh(`/repos/${login}/AdventurePilotWebsite`, token);
  if (fork.ok) return null;
  fork = await gh(`/repos/${REPO}/forks`, token, { method: "POST" });
  return fork.ok ? null : json({ ok: false, error: "Fork failed" }, 502);
}

/** branch off the fork's main; error response on failure, null on success */
async function branchOffForkMain(
  login: string,
  token: string,
  branch: string
): Promise<Response | null> {
  const ref = (
    (await (
      await gh(`/repos/${login}/AdventurePilotWebsite/git/ref/heads/main`, token)
    ).json()) as { object?: { sha?: string } }
  ).object;
  if (!ref?.sha)
    return json({ ok: false, error: "Could not read fork main" }, 502);
  const res = await gh(`/repos/${login}/AdventurePilotWebsite/git/refs`, token, {
    method: "POST",
    body: { ref: `refs/heads/${branch}`, sha: ref.sha },
  });
  return res.ok ? null : json({ ok: false, error: "Branch creation failed" }, 502);
}

async function openPullRequest(
  login: string,
  token: string,
  opts: { branch: string; title: string; body: string }
): Promise<Response> {
  return gh(`/repos/${REPO}/pulls`, token, {
    method: "POST",
    body: {
      title: opts.title,
      head: `${login}:${opts.branch}`,
      base: "main",
      body: opts.body,
    },
  });
}

/** upstream entry file on main (raw MDX + blob sha), or null */
async function fetchEntry(
  kind: string,
  slug: string,
  token: string
): Promise<{ raw: string; sha: string } | null> {
  const res = await gh(
    `/repos/${REPO}/contents/content/${kind}/${slug}.mdx?ref=main`,
    token
  );
  if (!res.ok) return null;
  const data = (await res.json()) as { content?: string; sha?: string };
  if (!data.content || !data.sha) return null;
  const bytes = Uint8Array.from(
    atob(data.content.replace(/\s/g, "")),
    (c) => c.charCodeAt(0)
  );
  return { raw: new TextDecoder().decode(bytes), sha: data.sha };
}

/** validation + sanitization shared by create and edit submissions.
 * Model proposals are catalog data now: title (+ optional one-line
 * description) and tags — scores live in RatingDO, not in frontmatter. */
type EntryContent = {
  title: string;
  body: string;
  description: string;
  tags: string[];
  excerpt: string;
};

function buildEntryContent(
  input: SubmitInput,
  isModel: boolean
): { content: EntryContent } | { error: Response } {
  const title = (input.title ?? "").trim();
  const body = (input.body ?? "").trim();
  const description = (input.description ?? "").trim();
  if (!title || (!isModel && !body)) {
    return {
      error: json(
        { ok: false, error: "type, title and content are required" },
        400
      ),
    };
  }
  // tags: allowlist-adjacent governance is the PR review; here we only
  // sanitize shape (strings, trimmed, capped) so the frontmatter stays valid
  const tags = Array.isArray(input.tags)
    ? Array.from(
        new Set(
          input.tags
            .filter((t): t is string => typeof t === "string")
            .map((t) => t.trim().slice(0, 40))
            .filter(Boolean)
        )
      ).slice(0, 8)
    : [];
  const excerpt =
    (isModel ? description : body)
      .split("\n")
      .find((l) => l.trim())
      ?.slice(0, 140) ?? "";
  return { content: { title, body, description, tags, excerpt } };
}

/* ---------- portal routes ---------- */

async function portalSubmit(request: Request, env: Env): Promise<Response> {
  if (!isSameOrigin(request)) {
    return json({ ok: false, error: "forbidden" }, 403);
  }
  const token = parseCookies(request.headers.get("cookie")).portal_token;
  if (!token) return json({ ok: false, error: "login" }, 401);

  let input: SubmitInput;
  try {
    input = (await request.json()) as SubmitInput;
  } catch {
    return json({ ok: false, error: "Bad request" }, 400);
  }

  const me = (await (await gh("/user", token)).json()) as { login?: string };
  if (!me.login)
    return json({ ok: false, error: "Session expired, sign in again" }, 401);
  if (!(await isAllowlisted(me.login))) {
    return json(
      { ok: false, error: `${me.login} is not on the contributor allowlist` },
      403
    );
  }

  return input.edit
    ? portalEditSubmit(me.login, token, input)
    : portalCreateSubmit(me.login, token, input);
}

async function portalCreateSubmit(
  login: string,
  token: string,
  input: SubmitInput
): Promise<Response> {
  const isModel = input.type === "model";
  const kind = isModel ? "models" : input.type === "blog" ? "blog" : null;
  if (!kind)
    return json(
      { ok: false, error: "type, title and content are required" },
      400
    );
  const built = buildEntryContent(input, isModel);
  if ("error" in built) return built.error;
  const { title, body, tags, excerpt } = built.content;

  const forkErr = await ensureFork(login, token);
  if (forkErr) return forkErr;

  const slug = slugify(title);
  const branch = `content/${kind}/${slug}-${Date.now()}`;
  const branchErr = await branchOffForkMain(login, token, branch);
  if (branchErr) return branchErr;

  const fmLines = renderFrontmatter({
    title,
    date: new Date().toISOString().slice(0, 10),
    author: login,
    excerpt,
    ...(tags.length ? { tags } : {}),
  });
  const mdx = renderMdx(fmLines, isModel ? null : body);

  const filePath = `content/${kind}/${slug}.mdx`;
  const existing = await gh(
    `/repos/${login}/AdventurePilotWebsite/contents/${filePath}?ref=${branch}`,
    token
  );
  const existingJson = existing.ok
    ? ((await existing.json()) as { sha?: string })
    : {};
  const put = await gh(
    `/repos/${login}/AdventurePilotWebsite/contents/${filePath}`,
    token,
    {
      method: "PUT",
      body: {
        message: `Add ${kind === "blog" ? "blog post" : "model review"}: ${title}`,
        content: b64(new TextEncoder().encode(mdx).buffer as ArrayBuffer),
        branch,
        ...(existingJson.sha ? { sha: existingJson.sha } : {}),
      },
    }
  );
  if (!put.ok) return json({ ok: false, error: "File write failed" }, 502);

  const pr = await openPullRequest(login, token, {
    branch,
    title: `[portal] ${title}`,
    body: `Submitted via the AdventurePilot website portal by @${login}.`,
  });
  const prJson = (await pr.json()) as { html_url?: string };
  if (!pr.ok || !prJson.html_url) {
    return json({ ok: false, error: "PR creation failed" }, 502);
  }
  return json({ ok: true, url: prJson.html_url });
}

/**
 * Edit an existing entry through the same PR flow. The change is applied on
 * top of the file as it exists on upstream main (never the possibly-stale
 * fork copy): the fork is synced first so the PR diff contains only this
 * edit. The slug is locked — the title may change, the URL never does.
 */
async function portalEditSubmit(
  login: string,
  token: string,
  input: SubmitInput
): Promise<Response> {
  const kind = input.edit?.kind ?? "";
  const slug = input.edit?.slug ?? "";
  if (!COMMENT_KINDS.has(kind) || !SLUG_RE.test(slug)) {
    return json({ ok: false, error: "bad request" }, 400);
  }
  // under the community-ratings paradigm, model entries are catalog data
  // (title/tags/excerpt) edited via repo PRs for now; scores live in
  // RatingDO. Only blog posts are portal-editable.
  if (kind === "models") {
    return json(
      { ok: false, error: "Model entries are edited via pull requests" },
      400
    );
  }
  const entry = await fetchEntry(kind, slug, token);
  if (!entry) return json({ ok: false, error: "Entry not found" }, 404);
  const { fm } = parseMdx(entry.raw);
  // authorization is re-verified here: the GET prefill never earns trust
  if (fm.author !== login && !isOwnerLogin(login)) {
    return json(
      { ok: false, error: "You can only edit your own entries" },
      403
    );
  }

  const isModel = false; // blog-only from here on
  const built = buildEntryContent(input, isModel);
  if ("error" in built) return built.error;
  const { title, body, tags, excerpt } = built.content;

  const forkErr = await ensureFork(login, token);
  if (forkErr) return forkErr;
  // sync the fork so the edit lands on top of current main; a failure here
  // (e.g. a conflicted fork) surfaces as a messy-but-reviewable PR diff
  await gh(`/repos/${login}/AdventurePilotWebsite/merge-upstream`, token, {
    method: "POST",
    body: { branch: "main" },
  });
  const branch = `content/${kind}/${slug}-edit-${Date.now()}`;
  const branchErr = await branchOffForkMain(login, token, branch);
  if (branchErr) return branchErr;

  // keep unknown frontmatter keys and the original date; override the
  // editable fields (blog: title/excerpt/tags/body)
  const nextFm: Record<string, unknown> = {
    ...fm,
    title,
    excerpt,
    ...(tags.length ? { tags } : {}),
    updated: new Date().toISOString().slice(0, 10),
  };
  const mdx = renderMdx(renderFrontmatter(nextFm), body);

  const filePath = `content/${kind}/${slug}.mdx`;
  const onBranch = await gh(
    `/repos/${login}/AdventurePilotWebsite/contents/${filePath}?ref=${branch}`,
    token
  );
  const branchJson = onBranch.ok
    ? ((await onBranch.json()) as { sha?: string })
    : {};
  const put = await gh(
    `/repos/${login}/AdventurePilotWebsite/contents/${filePath}`,
    token,
    {
      method: "PUT",
      body: {
        message: `Edit ${kind === "blog" ? "blog post" : "model review"}: ${title}`,
        content: b64(new TextEncoder().encode(mdx).buffer as ArrayBuffer),
        branch,
        ...(branchJson.sha ? { sha: branchJson.sha } : {}),
      },
    }
  );
  if (!put.ok) return json({ ok: false, error: "File write failed" }, 502);

  const ownerNote =
    isOwnerLogin(login) && fm.author !== login
      ? ` (owner edit of @${String(fm.author)}'s entry)`
      : "";
  const pr = await openPullRequest(login, token, {
    branch,
    title: `[portal] edit: ${title}`,
    body: `Edit submitted via the AdventurePilot website portal by @${login}${ownerNote}.`,
  });
  const prJson = (await pr.json()) as { html_url?: string };
  if (!pr.ok || !prJson.html_url) {
    return json({ ok: false, error: "PR creation failed" }, 502);
  }
  return json({ ok: true, url: prJson.html_url });
}

/** prefill fetch for the edit form; allowlist + author-or-owner only */
async function portalEdit(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  if (request.method !== "GET") {
    return json({ ok: false, error: "method not allowed" }, 405);
  }
  const token = parseCookies(request.headers.get("cookie")).portal_token;
  if (!token) return json({ ok: false, error: "login" }, 401);
  const me = (await (await gh("/user", token)).json()) as { login?: string };
  if (!me.login) return json({ ok: false, error: "login" }, 401);
  if (!(await isAllowlisted(me.login))) {
    return json({ ok: false, error: "not allowlisted" }, 403);
  }
  const kind = url.searchParams.get("kind") ?? "";
  const slug = url.searchParams.get("slug") ?? "";
  // blog-only under the community-ratings paradigm (see portalEditSubmit);
  // model entries are catalog data edited via repo PRs
  if (kind !== "blog" || !SLUG_RE.test(slug)) {
    return json({ ok: false, error: "bad request" }, 400);
  }
  const entry = await fetchEntry(kind, slug, token);
  if (!entry) return json({ ok: false, error: "not found" }, 404);
  const { fm, body } = parseMdx(entry.raw);
  if (fm.author !== me.login && !isOwnerLogin(me.login)) {
    return json({ ok: false, error: "forbidden" }, 403);
  }
  return json({
    ok: true,
    kind,
    slug,
    title: typeof fm.title === "string" ? fm.title : "",
    date: typeof fm.date === "string" ? fm.date : "",
    tags: Array.isArray(fm.tags) ? fm.tags : [],
    body,
  });
}
// minimal KV surface we use; avoids pulling @cloudflare/workers-types into
// the Next tsconfig (worker is transpiled by wrangler, not Next)
type KVBinding = {
  get(key: string): Promise<string | null>;
  put(
    key: string,
    value: string,
    opts?: { expirationTtl?: number }
  ): Promise<void>;
};

/* ---------- rate limiting (per-IP Durable Object counters) ----------
   Zone-level WAF rate limiting isn't available on workers.dev, so we carry a
   minimal fixed-window counter here. KV was the first attempt but its
   account-level write throttling rejects bursts (429s) exactly when a limiter
   matters; Durable Objects handle the write rate and count atomically.
   Fails open on DO errors: a broken limiter must not break the portal. */

const RATE_LIMITS: Record<string, { limit: number; windowSec: number }> = {
  // keys are "METHOD path": GET list reads stay unlimited, writes don't
  // submit is expensive (fork + branch + PR); the rest are light polls
  "POST /api/portal/submit": { limit: 5, windowSec: 600 },
  // light prefill fetch (edit form); generous but bounded
  "GET /api/portal/edit": { limit: 30, windowSec: 60 },
  // 60/min: detail pages poll session from two components (comments +
  // ratings); a heavy reader flipping through ~15 pages a minute would
  // otherwise start hitting the cap
  "GET /api/portal/session": { limit: 60, windowSec: 60 },
  "GET /api/portal/login": { limit: 10, windowSec: 60 },
  "GET /api/portal/callback": { limit: 10, windowSec: 60 },
  // reads are generous but not unlimited: the all=1 path costs a GitHub
  // /user call per request, so the open read surface stays capped
  "GET /api/comments": { limit: 120, windowSec: 60 },
  "POST /api/comments": { limit: 5, windowSec: 600 },
  "POST /api/comments/hide": { limit: 30, windowSec: 60 },
  "POST /api/comments/restore": { limit: 30, windowSec: 60 },
  // ratings: one row per user (upsert), so writes can't multiply; the GET
  // cap mirrors comments — a session cookie makes each read cost a
  // GitHub /user call for the "my rating" lookup
  "GET /api/ratings": { limit: 120, windowSec: 60 },
  "POST /api/ratings": { limit: 10, windowSec: 60 },
  "POST /api/ratings/clear": { limit: 10, windowSec: 60 },
};

type DOState = {
  storage: {
    sql: {
      exec<T = unknown>(sql: string, ...params: unknown[]): {
        toArray(): T[];
      };
    };
  };
};

type DOStub = {
  fetch(input: string, init?: { method?: string; body?: string }): Promise<Response>;
};

type DODoBinding = {
  idFromName(name: string): unknown;
  get(id: unknown): DOStub;
};

export class RateLimitDO {
  state: DOState;
  constructor(state: DOState) {
    this.state = state;
  }
  async fetch(req: Request): Promise<Response> {
    const { limit, windowSec } = (await req.json()) as {
      limit: number;
      windowSec: number;
    };
    const now = Math.floor(Date.now() / 1000);
    const win = Math.floor(now / windowSec);
    const sql = this.state.storage.sql;
    sql.exec(
      "CREATE TABLE IF NOT EXISTS rl (id INTEGER PRIMARY KEY, win INTEGER, count INTEGER)"
    );
    const row = sql
      .exec<{ win: number; count: number }>(
        "SELECT win, count FROM rl WHERE id = 1"
      )
      .toArray()[0];
    let count: number;
    if (!row || row.win !== win) {
      sql.exec("INSERT OR REPLACE INTO rl (id, win, count) VALUES (1, ?, 1)", win);
      count = 1;
    } else {
      count = row.count + 1;
      sql.exec("UPDATE rl SET count = ? WHERE id = 1", count);
    }
    if (count > limit) {
      return new Response(null, {
        status: 429,
        headers: { "retry-after": String(windowSec - (now % windowSec)) },
      });
    }
    return new Response(null, {
      status: 200,
      headers: {
        "x-ratelimit-limit": String(limit),
        "x-ratelimit-remaining": String(Math.max(0, limit - count)),
      },
    });
  }
}

async function rateLimit(
  request: Request,
  env: Env,
  pathname: string
): Promise<Response | null> {
  const cfg = RATE_LIMITS[`${request.method} ${pathname}`];
  if (!cfg || !env.RATE_LIMIT_DO) return null;
  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
  try {
    const stub = env.RATE_LIMIT_DO.get(env.RATE_LIMIT_DO.idFromName(ip));
    const res = await stub.fetch("http://rl/check", {
      method: "POST",
      body: JSON.stringify(cfg),
    });
    if (res.status === 429) {
      return new Response(
        JSON.stringify({ ok: false, error: "Too many requests — slow down." }),
        {
          status: 429,
          headers: {
            "content-type": "application/json",
            "retry-after": res.headers.get("retry-after") ?? "60",
          },
        }
      );
    }
  } catch {
    // fail open: limiter problems must not take the portal down
  }
  return null;
}

/* ---------- comments (per-entry Durable Object, SQLite) ---------- */

const COMMENT_KINDS = new Set(["models", "blog"]);
const SLUG_RE = /^[a-z0-9-]{1,80}$/;
const COMMENT_LIST_CAP = 200;
const COMMENT_AUTHOR_COOLDOWN_MS = 30_000;

export class CommentDO {
  state: DOState;
  constructor(state: DOState) {
    this.state = state;
  }
  async fetch(req: Request): Promise<Response> {
    const { pathname, searchParams } = new URL(req.url);
    const sql = this.state.storage.sql;
    sql.exec(
      "CREATE TABLE IF NOT EXISTS comments (id INTEGER PRIMARY KEY AUTOINCREMENT, author TEXT NOT NULL, body TEXT NOT NULL, created INTEGER NOT NULL, state TEXT NOT NULL DEFAULT 'published')"
    );

    if (pathname === "/list") {
      const all = searchParams.get("all") === "1";
      const rows = sql
        .exec<{
          id: number;
          author: string;
          body: string;
          created: number;
          state: string;
        }>(
          `SELECT id, author, body, created, state FROM comments ${
            all ? "" : "WHERE state = 'published' "
          }ORDER BY id DESC LIMIT ?`,
          COMMENT_LIST_CAP
        )
        .toArray();
      rows.reverse();
      const { c } = sql
        .exec<{ c: number }>(
          "SELECT COUNT(*) AS c FROM comments WHERE state = 'published'"
        )
        .toArray()[0];
      return json({ comments: rows, total: c });
    }

    if (pathname === "/add" && req.method === "POST") {
      const { author, body } = (await req.json()) as {
        author?: string;
        body?: string;
      };
      if (!author || !body)
        return json({ ok: false, error: "bad request" }, 400);
      // per-author cooldown: catches one account spraying from one IP
      const last = sql
        .exec<{ m: number | null }>(
          "SELECT MAX(created) AS m FROM comments WHERE author = ?",
          author
        )
        .toArray()[0];
      if (last.m !== null && Date.now() - last.m < COMMENT_AUTHOR_COOLDOWN_MS) {
        return json({ ok: false, error: "cooldown" }, 429);
      }
      sql.exec(
        "INSERT INTO comments (author, body, created) VALUES (?, ?, ?)",
        author,
        body,
        Date.now()
      );
      return json({ ok: true });
    }

    if (pathname === "/state" && req.method === "POST") {
      const { id, state } = (await req.json()) as {
        id?: number;
        state?: string;
      };
      if (
        typeof id !== "number" ||
        (state !== "published" && state !== "hidden")
      ) {
        return json({ ok: false, error: "bad request" }, 400);
      }
      sql.exec("UPDATE comments SET state = ? WHERE id = ?", state, id);
      return json({ ok: true });
    }

    return json({ ok: false, error: "not found" }, 404);
  }
}

/* ---------- comment board helper ----------
   One open path for every comment route: validate the board key and the
   binding, hand back a stub or a ready-made error response. */

type Board =
  | { stub: DOStub; error?: undefined }
  | { stub?: undefined; error: Response };

function openBoard(env: Env, kind: string, slug: string): Board {
  if (!COMMENT_KINDS.has(kind) || !SLUG_RE.test(slug)) {
    return { error: json({ ok: false, error: "bad request" }, 400) };
  }
  if (!env.COMMENTS_DO) {
    return { error: json({ ok: false, error: "comments unavailable" }, 502) };
  }
  return {
    stub: env.COMMENTS_DO.get(env.COMMENTS_DO.idFromName(`${kind}/${slug}`)),
  };
}

/* ---------- comment moderation ----------
   hide and restore share one guarded path: same-origin, owner-only,
   validated ids; only the target state differs. */

async function moderateComment(
  request: Request,
  env: Env,
  state: "published" | "hidden"
): Promise<Response> {
  if (!isSameOrigin(request)) {
    return json({ ok: false, error: "forbidden" }, 403);
  }
  const login = await loginFromRequest(request);
  if (!isOwnerLogin(login)) {
    return json({ ok: false, error: "forbidden" }, 403);
  }
  let input: { kind?: string; slug?: string; id?: number };
  try {
    input = await request.json();
  } catch {
    return json({ ok: false, error: "bad request" }, 400);
  }
  if (typeof input.id !== "number") {
    return json({ ok: false, error: "bad request" }, 400);
  }
  const board = openBoard(env, input.kind ?? "", input.slug ?? "");
  if (board.error) return board.error;
  const res = await board.stub.fetch("http://do/state", {
    method: "POST",
    body: JSON.stringify({ id: input.id, state }),
  });
  if (!res.ok) {
    return json({ ok: false, error: "comments unavailable" }, 502);
  }
  await invalidateApiCache(request, [
    `/api/comments?kind=${encodeURIComponent(
      input.kind ?? ""
    )}&slug=${encodeURIComponent(input.slug ?? "")}`,
  ]);
  return json({ ok: true });
}

/* ---------- community ratings (per-model Durable Object) ----------
   One row per GitHub user carrying all three category scores — the form
   always rates the triple, so revise = UPDATE and retract = DELETE fall
   out naturally, and averages can never double-count a user. Every
   mutation appends to rating_log: ratings are mutable, the log is the
   record of who changed what and when. */

export class RatingDO {
  state: DOState;
  constructor(state: DOState) {
    this.state = state;
  }
  async fetch(req: Request): Promise<Response> {
    const { pathname, searchParams } = new URL(req.url);
    const sql = this.state.storage.sql;
    sql.exec(
      "CREATE TABLE IF NOT EXISTS ratings (login TEXT PRIMARY KEY, lateral INTEGER NOT NULL, longitudinal INTEGER NOT NULL, traffic INTEGER NOT NULL, updated INTEGER NOT NULL)"
    );
    sql.exec(
      "CREATE TABLE IF NOT EXISTS rating_log (id INTEGER PRIMARY KEY AUTOINCREMENT, login TEXT NOT NULL, action TEXT NOT NULL, lateral INTEGER, longitudinal INTEGER, traffic INTEGER, at INTEGER NOT NULL)"
    );

    if (pathname === "/stats") {
      const { n, la, lo, tr } = sql
        .exec<{ n: number; la: number | null; lo: number | null; tr: number | null }>(
          "SELECT COUNT(*) AS n, AVG(lateral) AS la, AVG(longitudinal) AS lo, AVG(traffic) AS tr FROM ratings"
        )
        .toArray()[0];
      const out: Record<string, unknown> = {
        total: n,
        avg: {
          lateral: la,
          longitudinal: lo,
          traffic: tr,
          overall:
            la !== null && lo !== null && tr !== null
              ? (la + lo + tr) / 3
              : null,
        },
      };
      // the caller (worker) decides who may see per-rater rows
      if (searchParams.get("all") === "1") {
        out.raters = sql
          .exec<{
            login: string;
            lateral: number;
            longitudinal: number;
            traffic: number;
            updated: number;
          }>(
            "SELECT login, lateral, longitudinal, traffic, updated FROM ratings ORDER BY updated DESC"
          )
          .toArray();
      }
      const login = searchParams.get("login");
      if (login) {
        out.mine =
          sql
            .exec<{
              lateral: number;
              longitudinal: number;
              traffic: number;
              updated: number;
            }>(
              "SELECT lateral, longitudinal, traffic, updated FROM ratings WHERE login = ?",
              login
            )
            .toArray()[0] ?? null;
      }
      return json(out);
    }

    if (pathname === "/set" && req.method === "POST") {
      const { login, lateral, longitudinal, traffic } =
        (await req.json()) as Record<string, unknown>;
      if (
        typeof login !== "string" ||
        !login ||
        clampRating(lateral) === null ||
        clampRating(longitudinal) === null ||
        clampRating(traffic) === null
      ) {
        return json({ ok: false, error: "bad request" }, 400);
      }
      const exists = sql
        .exec<{ c: number }>(
          "SELECT COUNT(*) AS c FROM ratings WHERE login = ?",
          login
        )
        .toArray()[0].c;
      if (exists) {
        sql.exec(
          "UPDATE ratings SET lateral = ?, longitudinal = ?, traffic = ?, updated = ? WHERE login = ?",
          lateral,
          longitudinal,
          traffic,
          Date.now(),
          login
        );
      } else {
        sql.exec(
          "INSERT INTO ratings (login, lateral, longitudinal, traffic, updated) VALUES (?, ?, ?, ?, ?)",
          login,
          lateral,
          longitudinal,
          traffic,
          Date.now()
        );
      }
      sql.exec(
        "INSERT INTO rating_log (login, action, lateral, longitudinal, traffic, at) VALUES (?, ?, ?, ?, ?, ?)",
        login,
        exists ? "update" : "insert",
        lateral,
        longitudinal,
        traffic,
        Date.now()
      );
      return json({ ok: true });
    }

    if (pathname === "/clear" && req.method === "POST") {
      const { login } = (await req.json()) as { login?: string };
      if (typeof login !== "string" || !login) {
        return json({ ok: false, error: "bad request" }, 400);
      }
      const existed = sql
        .exec<{ c: number }>(
          "SELECT COUNT(*) AS c FROM ratings WHERE login = ?",
          login
        )
        .toArray()[0].c;
      sql.exec("DELETE FROM ratings WHERE login = ?", login);
      if (existed) {
        sql.exec(
          "INSERT INTO rating_log (login, action, at) VALUES (?, 'clear', ?)",
          login,
          Date.now()
        );
      }
      return json({ ok: true });
    }

    return json({ ok: false, error: "not found" }, 404);
  }
}

/** open one model's rating board: slug + binding, or a ready-made error */
function openRatings(env: Env, slug: string): Board {
  if (!SLUG_RE.test(slug)) {
    return { error: json({ ok: false, error: "bad request" }, 400) };
  }
  if (!env.RATINGS_DO) {
    return { error: json({ ok: false, error: "ratings unavailable" }, 502) };
  }
  return {
    stub: env.RATINGS_DO.get(env.RATINGS_DO.idFromName(slug)),
  };
}

/** GET /api/ratings — aggregate (single slug), batch (?slugs=), or owner audit (?all=1) */
async function ratingsList(request: Request, env: Env, url: URL): Promise<Response> {
  const slugsParam = url.searchParams.get("slugs");
  if (slugsParam !== null) {
    const slugs = slugsParam.split(",").filter(Boolean).slice(0, 30);
    if (slugs.length === 0 || slugs.some((s) => !SLUG_RE.test(s))) {
      return json({ ok: false, error: "bad request" }, 400);
    }
    const entries = await Promise.all(
      slugs.map(async (slug) => {
        const board = openRatings(env, slug);
        if (board.error) return [slug, null] as const;
        const res = await board.stub.fetch("http://do/stats");
        if (!res.ok) return [slug, null] as const;
        const d = (await res.json()) as {
          total: number;
          avg: Record<string, number | null>;
        };
        return [slug, d] as const;
      })
    );
    const ratings: Record<string, unknown> = {};
    for (const [slug, d] of entries) if (d) ratings[slug] = d;
    return json({ ok: true, ratings });
  }

  const slug = url.searchParams.get("slug") ?? "";
  const board = openRatings(env, slug);
  if (board.error) return board.error;
  const login = await loginFromRequest(request);
  // audit flag is server-verified, same rule as the comment board
  const all =
    url.searchParams.get("all") === "1" && isOwnerLogin(login);
  const q = new URLSearchParams({ all: all ? "1" : "0" });
  if (login) q.set("login", login);
  const res = await board.stub.fetch(`http://do/stats?${q}`);
  if (!res.ok) return json({ ok: false, error: "ratings unavailable" }, 502);
  const d = (await res.json()) as Record<string, unknown>;
  return json({ ok: true, slug, ...d });
}

/** POST /api/ratings — upsert the caller's own triple; open to any GitHub user */
async function ratingsSet(request: Request, env: Env): Promise<Response> {
  if (!isSameOrigin(request)) {
    return json({ ok: false, error: "forbidden" }, 403);
  }
  const login = await loginFromRequest(request);
  if (!login) return json({ ok: false, error: "login" }, 401);
  let input: { slug?: string; lateral?: unknown; longitudinal?: unknown; traffic?: unknown };
  try {
    input = (await request.json()) as typeof input;
  } catch {
    return json({ ok: false, error: "bad request" }, 400);
  }
  const board = openRatings(env, input.slug ?? "");
  if (board.error) return board.error;
  if (
    clampRating(input.lateral) === null ||
    clampRating(input.longitudinal) === null ||
    clampRating(input.traffic) === null
  ) {
    return json(
      { ok: false, error: "all three category ratings (1-5) are required" },
      400
    );
  }
  const res = await board.stub.fetch("http://do/set", {
    method: "POST",
    body: JSON.stringify({
      login,
      lateral: input.lateral,
      longitudinal: input.longitudinal,
      traffic: input.traffic,
    }),
  });
  if (!res.ok) return json({ ok: false, error: "ratings unavailable" }, 502);
  await invalidateApiCache(request, [
    `/api/ratings?slug=${encodeURIComponent(input.slug ?? "")}`,
  ]);
  return json({ ok: true });
}

/** POST /api/ratings/clear — retract the caller's own rating */
async function ratingsClear(request: Request, env: Env): Promise<Response> {
  if (!isSameOrigin(request)) {
    return json({ ok: false, error: "forbidden" }, 403);
  }
  const login = await loginFromRequest(request);
  if (!login) return json({ ok: false, error: "login" }, 401);
  let input: { slug?: string };
  try {
    input = (await request.json()) as typeof input;
  } catch {
    return json({ ok: false, error: "bad request" }, 400);
  }
  const board = openRatings(env, input.slug ?? "");
  if (board.error) return board.error;
  const res = await board.stub.fetch("http://do/clear", {
    method: "POST",
    body: JSON.stringify({ login }),
  });
  if (!res.ok) return json({ ok: false, error: "ratings unavailable" }, 502);
  await invalidateApiCache(request, [
    `/api/ratings?slug=${encodeURIComponent(input.slug ?? "")}`,
  ]);
  return json({ ok: true });
}

/* ---------- edge cache for anonymous reads ----------
   GET /api/ratings (single + batch) and GET /api/comments are the
   hottest reads on the site and change a few times a day, so they are
   served from the Cache API for ~60s — zero DO hops on a hit. Two
   guards keep personalization out of shared cache entries: a request
   carrying the portal_token cookie never reads or writes the cache
   (those responses carry the caller's own `mine` rating and, for the
   owner with all=1, hidden comments), and ?all=1 is treated the same
   way. Any successful mutation deletes the exact list URL it changed
   so the actor sees their own write immediately; everyone else
   converges within the TTL. The batch ?slugs= URL can't be enumerated
   for deletion (any slug subset could be cached), so list pages
   converge on the TTL — acceptable for community averages. The
   x-ap-cache-ts header marks cached responses (also a debug aid). */

const API_CACHE_TTL_MS = 60_000;
const API_CACHE_TS = "x-ap-cache-ts";

function apiCacheEligible(request: Request, url: URL): boolean {
  if (parseCookies(request.headers.get("cookie")).portal_token) return false;
  if (url.searchParams.get("all") === "1") return false;
  return true;
}

async function apiCacheGet(request: Request): Promise<Response | null> {
  const hit = await caches.default.match(request);
  if (!hit) return null;
  const ts = Number(hit.headers.get(API_CACHE_TS));
  if (!Number.isFinite(ts) || Date.now() - ts > API_CACHE_TTL_MS) {
    await caches.default.delete(request);
    return null;
  }
  return hit;
}

async function apiCacheStore(request: Request, res: Response): Promise<void> {
  if (!res.ok) return;
  const entry = res.clone();
  entry.headers.set(API_CACHE_TS, String(Date.now()));
  await caches.default.put(request, entry);
}

/** Drop the cached list URLs a mutation just changed, on this host. */
async function invalidateApiCache(
  request: Request,
  paths: string[]
): Promise<void> {
  const host = request.headers.get("host");
  if (!host) return;
  await Promise.all(
    paths.map((p) => caches.default.delete(new Request(`https://${host}${p}`)))
  );
}

/* ---------- router ---------- */

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // one canonical host: www 301s to the apex before anything else runs
    if (url.hostname === "www.adventurepilot.dev") {
      url.hostname = "adventurepilot.dev";
      return Response.redirect(url.toString(), 301);
    }

    if (url.pathname === "/api/health") {
      return new Response(JSON.stringify({ ok: true }), {
        headers: { "content-type": "application/json" },
      });
    }
    const limited = await rateLimit(request, env, url.pathname);
    if (limited) return limited;

    if (url.pathname === "/api/portal/login") return portalLogin(request, env);
    if (url.pathname === "/api/portal/session") {
      const login = await loginFromRequest(request);
      if (!login) return json({ ok: false });
      return json({
        ok: true,
        login,
        allowlisted: await isAllowlisted(login),
      });
    }
    if (url.pathname === "/api/portal/callback") return portalCallback(request, env);
    if (url.pathname === "/api/portal/submit" && request.method === "POST") {
      return portalSubmit(request, env);
    }
    if (url.pathname === "/api/portal/edit") {
      return portalEdit(request, env);
    }
    if (url.pathname === "/api/ratings") {
      if (request.method === "GET") {
        const eligible = apiCacheEligible(request, url);
        if (eligible) {
          const hit = await apiCacheGet(request);
          if (hit) return hit;
        }
        const res = await ratingsList(request, env, url);
        if (eligible) await apiCacheStore(request, res);
        return res;
      }
      if (request.method === "POST") return ratingsSet(request, env);
      return json({ ok: false, error: "method not allowed" }, 405);
    }
    if (url.pathname === "/api/ratings/clear" && request.method === "POST") {
      return ratingsClear(request, env);
    }

    if (url.pathname === "/api/comments") {
      if (request.method === "GET") {
        const eligible = apiCacheEligible(request, url);
        if (eligible) {
          const hit = await apiCacheGet(request);
          if (hit) return hit;
        }
        const kind = url.searchParams.get("kind") ?? "";
        const slug = url.searchParams.get("slug") ?? "";
        const board = openBoard(env, kind, slug);
        if (board.error) return board.error;
        let all = false;
        if (url.searchParams.get("all") === "1") {
          // hidden comments are owner-only: verified server-side, the
          // client flag is never trusted on its own
          all = isOwnerLogin(await loginFromRequest(request));
        }
        const res = await board.stub.fetch(
          `http://do/list?all=${all ? 1 : 0}`
        );
        const body = await res.text();
        const out = new Response(body, {
          status: res.status,
          headers: {
            "content-type": "application/json",
            "x-content-type-options": "nosniff",
          },
        });
        if (eligible) await apiCacheStore(request, out);
        return out;
      }
      if (request.method === "POST") {
        if (!isSameOrigin(request)) {
          return json({ ok: false, error: "forbidden" }, 403);
        }
        const login = await loginFromRequest(request);
        if (!login) return json({ ok: false, error: "login" }, 401);
        let input: { kind?: string; slug?: string; body?: string };
        try {
          input = await request.json();
        } catch {
          return json({ ok: false, error: "bad request" }, 400);
        }
        const body = (input.body ?? "").trim();
        if (!body || body.length > COMMENT_MAX) {
          return json({ ok: false, error: "bad request" }, 400);
        }
        const board = openBoard(env, input.kind ?? "", input.slug ?? "");
        if (board.error) return board.error;
        const res = await board.stub.fetch("http://do/add", {
          method: "POST",
          body: JSON.stringify({ author: login, body }),
        });
        if (res.status === 429) {
          return json({ ok: false, error: "cooldown" }, 429);
        }
        if (!res.ok) {
          return json({ ok: false, error: "comments unavailable" }, 502);
        }
        await invalidateApiCache(request, [
          `/api/comments?kind=${encodeURIComponent(
            input.kind ?? ""
          )}&slug=${encodeURIComponent(input.slug ?? "")}`,
        ]);
        return json({ ok: true });
      }
      return json({ ok: false, error: "method not allowed" }, 405);
    }

    if (
      (url.pathname === "/api/comments/hide" ||
        url.pathname === "/api/comments/restore") &&
      request.method === "POST"
    ) {
      return moderateComment(
        request,
        env,
        url.pathname.endsWith("/hide") ? "hidden" : "published"
      );
    }

    // Future: POST /api/stripe/webhook (deferred)

    return respond(await env.ASSETS.fetch(request));
  },
};