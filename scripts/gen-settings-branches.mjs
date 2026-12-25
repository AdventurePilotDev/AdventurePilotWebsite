#!/usr/bin/env node
// Derive the branch tag (t) of each settings entry from the AdventurePilot
// fork's Sunnylink schema yaml (settings_ui_src/pages/*.yaml) on dev/stg/rel.
// A setting's keys are matched with word boundaries so ModelSpeedBoost never
// matches ModelSpeedBoostMinSpeed. Entries with empty keys (device-only
// features, apps) keep a hand-maintained tag and are skipped.
//
//   node scripts/gen-settings-branches.mjs --write   update content/settings.json
//   node scripts/gen-settings-branches.mjs --check   exit 1 on drift (CI warn step)
//
// Branch lines come in pairs (dev/dev-a, stg/stg-a, rel/rel-a); the docs treat
// a pair as one line, so presence on either counts. A setting whose yaml key
// exists on rel but describes only a partial feature (e.g. Screen Saver's
// basic switch) should use keys that exist only with the full feature.
//
// Tag semantics (also in content/settings.json meta):
//   on rel line     -> ""        (stable, no tag)
//   dev + stg lines -> "stg+dev" (tag: stg + dev today)
//   dev line only   -> "dev"     (tag: dev today)
//   stg line only   -> "stg"     (tag: stg today)
//   nowhere         -> keep manual tag, warn (stale keys)

import { readFileSync, writeFileSync } from "fs";

const REPO = "AdventurePilotDev/AdventurePilot";
const BRANCHES = ["dev", "dev-a", "stg", "stg-a", "rel", "rel-a"];
const PAGES_DIR = "openpilot/sunnypilot/sunnylink/settings_ui_src/pages";
const raw = (b, p) => `https://raw.githubusercontent.com/${REPO}/${b}/${p}`;

async function fetchText(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`HTTP ${r.status} for ${url}`);
  return r.text();
}

async function branchYaml(branch) {
  const r = await fetch(`https://api.github.com/repos/${REPO}/contents/${PAGES_DIR}?ref=${branch}`);
  if (!r.ok) throw new Error(`HTTP ${r.status} listing pages on ${branch}`);
  const list = await r.json();
  if (!Array.isArray(list)) throw new Error(`unexpected page listing on ${branch}`);
  const files = list.filter((f) => f.name.endsWith(".yaml"));
  const texts = await Promise.all(files.map((f) => fetchText(raw(branch, f.path))));
  return texts.join("\n");
}

const present = (haystack, key) =>
  new RegExp(`(^|[^A-Za-z0-9_])${key}($|[^A-Za-z0-9_])`).test(haystack);

function tagFor(pres) {
  const rel = pres["rel"] || pres["rel-a"];
  const dev = pres["dev"] || pres["dev-a"];
  const stg = pres["stg"] || pres["stg-a"];
  if (rel) return "";
  if (dev && stg) return "stg+dev";
  if (dev) return "dev";
  if (stg) return "stg";
  return null;
}

const mode = process.argv[2] === "--write" ? "write" : process.argv[2] === "--check" ? "check" : null;
if (!mode) {
  console.error("usage: gen-settings-branches.mjs [--check|--write]");
  process.exit(2);
}

const jsonPath = new URL("../content/settings.json", import.meta.url);
const doc = JSON.parse(readFileSync(jsonPath, "utf8"));

const yaml = {};
for (const b of BRANCHES) {
  process.stderr.write(`fetching ${b}...\n`);
  yaml[b] = await branchYaml(b);
}

let drift = 0;
const notes = [];
for (const f of doc.settings) {
  if (!f.keys || !f.keys.length) continue;
  const pres = {};
  for (const b of BRANCHES) pres[b] = f.keys.some((k) => present(yaml[b], k));
  const tag = tagFor(pres);
  if (tag === null) {
    notes.push(`WARN ${f.n}: no key found on any branch (stale keys?) — tag left manual`);
    continue;
  }
  const cur = f.t || "";
  if (tag !== cur) {
    notes.push(`${f.n}: ${cur || "(none)"} -> ${tag || "(none)"}`);
    if (mode === "write") f.t = tag;
    drift++;
  }
}

if (mode === "write" && drift) writeFileSync(jsonPath, JSON.stringify(doc, null, 2) + "\n");

for (const n of notes) console.log(n);
console.log(`\n${drift} tag(s) ${mode === "write" ? "updated" : "drifted"} of ${doc.settings.filter((f) => f.keys && f.keys.length).length} derived entries`);
if (mode === "check" && drift) process.exit(1);