import assert from "node:assert/strict";
import test from "node:test";

import worker from "../workers/src/worker";

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

async function withMockCache(run: () => Promise<void>) {
  const original = Object.getOwnPropertyDescriptor(globalThis, "caches");
  Object.defineProperty(globalThis, "caches", {
    configurable: true,
    value: {
      default: {
        match: async () => null,
        put: async () => undefined,
        delete: async () => true,
      },
    },
  });
  try {
    await run();
  } finally {
    if (original) Object.defineProperty(globalThis, "caches", original);
    else delete (globalThis as any).caches;
  }
}

test("OAuth stores the GitHub token server-side and logout revokes it", async () => {
  const originalFetch = globalThis.fetch;
  let storedToken = "";
  let storedExpiry = 0;
  let revoked = false;
  let deleted = false;

  const sessionBinding = {
    idFromName: (name: string) => name,
    get: (_id: unknown) => ({
      fetch: async (input: string, init?: { method?: string; body?: string }) => {
        if (input.endsWith("/put") && init?.method === "POST") {
          const body = JSON.parse(init.body ?? "{}") as {
            token?: string;
            expiresAt?: number;
          };
          storedToken = body.token ?? "";
          storedExpiry = body.expiresAt ?? 0;
          return jsonResponse({ ok: true });
        }
        if (input.endsWith("/get")) {
          return storedToken && storedExpiry > Date.now()
            ? jsonResponse({ ok: true, token: storedToken, expiresAt: storedExpiry })
            : jsonResponse({ ok: false }, 404);
        }
        if (input.endsWith("/delete") && init?.method === "POST") {
          storedToken = "";
          deleted = true;
          return jsonResponse({ ok: true });
        }
        return jsonResponse({ ok: false }, 404);
      },
    }),
  };

  const env = {
    ASSETS: { fetch: async () => new Response("not found", { status: 404 }) },
    SESSION_DO: sessionBinding,
    GITHUB_CLIENT_ID: "client-id",
    GITHUB_CLIENT_SECRET: "client-secret",
  } as any;

  globalThis.fetch = async (input: RequestInfo | URL) => {
    const url = input instanceof Request ? input.url : String(input);
    if (url === "https://github.com/login/oauth/access_token") {
      return jsonResponse({ access_token: "server-only-token" });
    }
    if (url === "https://api.github.com/user") {
      return jsonResponse({ login: "test-user" });
    }
    if (url === "https://api.github.com/applications/client-id/token") {
      revoked = true;
      return new Response(null, { status: 204 });
    }
    throw new Error(`Unexpected fetch: ${url}`);
  };

  try {
    const callback = await worker.fetch(
      new Request(
        "https://adventurepilot.dev/api/portal/callback?code=code&state=state-id",
        {
          headers: { cookie: "portal_state=state-id.%2Fcontribute" },
        }
      ),
      env
    );
    assert.equal(callback.status, 302);
    assert.equal(storedToken, "server-only-token");
    const callbackCookies = callback.headers.get("set-cookie") ?? "";
    assert(callbackCookies.includes("portal_session="), callbackCookies);
    assert(!callbackCookies.includes("server-only-token"), callbackCookies);
    assert(callbackCookies.includes("portal_token=;"), callbackCookies);

    const sessionId = callbackCookies.match(/portal_session=([^;]+)/)?.[1];
    assert(sessionId);
    const session = await worker.fetch(
      new Request("https://adventurepilot.dev/api/portal/session", {
        headers: { cookie: `portal_session=${sessionId}` },
      }),
      env
    );
    assert.equal(session.status, 200);
    assert.deepEqual(await session.json(), {
      ok: true,
      login: "test-user",
      allowlisted: false,
    });

    const logout = await worker.fetch(
      new Request("https://adventurepilot.dev/api/portal/logout", {
        method: "POST",
        headers: {
          cookie: `portal_session=${sessionId}`,
          "sec-fetch-site": "same-origin",
        },
      }),
      env
    );
    assert.equal(logout.status, 200);
    assert(revoked);
    assert(deleted);
    const logoutCookies = logout.headers.get("set-cookie") ?? "";
    assert(logoutCookies.includes("portal_session=;"), logoutCookies);
    assert(logoutCookies.includes("portal_token=;"), logoutCookies);

    revoked = false;
    const legacy = await worker.fetch(
      new Request("https://adventurepilot.dev/api/portal/session", {
        headers: { cookie: "portal_token=legacy-token" },
      }),
      env
    );
    assert.equal(legacy.status, 200);
    assert.deepEqual(await legacy.json(), { ok: false });
    assert(revoked);
    assert((legacy.headers.get("set-cookie") ?? "").includes("portal_token=;"));

    revoked = false;
    const staticResponse = await worker.fetch(
      new Request("https://adventurepilot.dev/", {
        headers: { cookie: "portal_token=legacy-token" },
      }),
      env
    );
    assert(!revoked);
    assert((staticResponse.headers.get("set-cookie") ?? "").includes("portal_token=;"));
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("unsupported OAuth methods are rejected", async () => {
  const response = await worker.fetch(
    new Request("https://adventurepilot.dev/api/portal/login", {
      method: "POST",
    }),
    { ASSETS: { fetch: async () => new Response("not found", { status: 404 }) } } as any
  );
  assert.equal(response.status, 405);
  assert.equal(response.headers.get("cache-control"), "private, no-store");
});

test("anonymous blog likes validate input and return updated counts", async () => {
  let count = 0;
  const env = {
    ASSETS: { fetch: async () => new Response("not found", { status: 404 }) },
    LIKES_DO: {
      idFromName: (name: string) => name,
      get: () => ({
        fetch: async (input: string, init?: { method?: string }) => {
          if (input.endsWith("/count")) return jsonResponse({ ok: true, count });
          if (input.endsWith("/like") && init?.method === "POST") {
            count += 1;
            return jsonResponse({ ok: true, count });
          }
          return jsonResponse({ ok: false, error: "not found" }, 404);
        },
      }),
    },
  } as any;

  await withMockCache(async () => {
    const slug = "this-year-at-adventurepilot";
    const get = await worker.fetch(
      new Request(`https://adventurepilot.dev/api/likes?slug=${slug}`),
      env
    );
    assert.equal(get.status, 200);
    assert.deepEqual(await get.json(), { ok: true, count: 0 });
    assert.equal(get.headers.get("cache-control"), "public, max-age=60");

    const post = await worker.fetch(
      new Request("https://adventurepilot.dev/api/likes", {
        method: "POST",
        headers: {
          origin: "https://adventurepilot.dev",
          "content-type": "application/json",
        },
        body: JSON.stringify({ slug }),
      }),
      env
    );
    assert.equal(post.status, 200);
    assert.deepEqual(await post.json(), { ok: true, count: 1 });
    assert.equal(post.headers.get("cache-control"), "private, no-store");
    assert.equal(count, 1);

    const invalid = await worker.fetch(
      new Request("https://adventurepilot.dev/api/likes?slug=..%2Fsecret"),
      env
    );
    assert.equal(invalid.status, 400);

    const crossOrigin = await worker.fetch(
      new Request("https://adventurepilot.dev/api/likes", {
        method: "POST",
        headers: {
          origin: "https://evil.example",
          "content-type": "application/json",
        },
        body: JSON.stringify({ slug }),
      }),
      env
    );
    assert.equal(crossOrigin.status, 403);
    assert.equal(count, 1);
  });
});

test("like writes honor the per-IP rate limiter", async () => {
  let likeCalled = false;
  const env = {
    ASSETS: { fetch: async () => new Response("not found", { status: 404 }) },
    RATE_LIMIT_DO: {
      idFromName: (ip: string) => ip,
      get: () => ({
        fetch: async () =>
          new Response(null, { status: 429, headers: { "retry-after": "60" } }),
      }),
    },
    LIKES_DO: {
      idFromName: (name: string) => name,
      get: () => ({
        fetch: async () => {
          likeCalled = true;
          return jsonResponse({ ok: true, count: 1 });
        },
      }),
    },
  } as any;

  const response = await worker.fetch(
    new Request("https://adventurepilot.dev/api/likes", {
      method: "POST",
      headers: {
        origin: "https://adventurepilot.dev",
        "content-type": "application/json",
      },
      body: JSON.stringify({ slug: "this-year-at-adventurepilot" }),
    }),
    env
  );
  assert.equal(response.status, 429);
  assert.equal(response.headers.get("retry-after"), "60");
  assert.equal(likeCalled, false);
});
