import assert from "node:assert/strict";
import test from "node:test";

import { mdToHtml } from "../lib/review";
import { safeNext } from "../workers/src/worker";

test("Markdown removes dangerous link and image protocols", () => {
  for (const input of [
    "[click](javascript:alert(1))",
    "[click](JaVaScRiPt:alert(1))",
    "[click](data:text/html,<script>alert(1)</script>)",
    "![x](javascript:alert(1))",
  ]) {
    const html = mdToHtml(input);
    assert(!html.toLowerCase().includes("javascript:"), html);
    assert(!html.toLowerCase().includes("data:text/html"), html);
    assert(!html.includes("<img"), html);
  }
});

test("Markdown escapes raw HTML and generated attributes", () => {
  const html = mdToHtml('<img src=x onerror=alert(1)>');
  assert(html.includes("&lt;img"));
  assert(!html.includes("<img"));

  const linked = mdToHtml(
    '[click](https://example.com "title\\\" onclick=\\\"alert(1)")'
  );
  assert(!linked.includes(' onclick="'), linked);
  assert(linked.includes("&quot;"), linked);
});

test("Markdown preserves safe relative and external links", () => {
  assert(mdToHtml("[relative](/models/example)").includes('href="/models/example"'));
  assert(mdToHtml("[external](https://example.com)").includes('href="https://example.com"'));
  assert(mdToHtml("![safe](https://example.com/image.png)").includes("<img"));
});

test("safeNext accepts same-origin paths", () => {
  assert.equal(safeNext("/models/example"), "/models/example");
  assert.equal(safeNext("/contribute?rate=example"), "/contribute?rate=example");
});

test("safeNext rejects external, control-character, and encoded redirect variants", () => {
  for (const input of [
    null,
    "",
    "https://evil.com",
    "//evil.com",
    "/\\evil.com",
    "/%09/evil.com",
    "/%0A/evil.com",
    "/%0D/evil.com",
    "/%5C%5Cevil.com",
    "/%2F%2Fevil.com",
    "/%2509/evil.com",
  ]) {
    assert.equal(safeNext(input), "", JSON.stringify(input));
  }
});
