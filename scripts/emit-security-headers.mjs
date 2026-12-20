// Emits the Cloudflare Transform Rule payload for the zone-level security
// headers, kept in sync with workers/src/security-headers.json (the single
// source). Static assets are served from the edge cache WITHOUT running the
// Worker, so the zone Transform Rule is what actually protects cached HTML —
// the Worker's harden() covers dynamic responses (defense in depth).
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const headers = JSON.parse(
  readFileSync(path.join(root, "workers", "src", "security-headers.json"), "utf8")
);

const rule = {
  expression: "true",
  actions: [
    {
      id: "set_headers",
      action: "set",
      from_value: {
        response_headers: Object.entries(headers).map(([name, value]) => ({
          name,
          value,
        })),
      },
    },
  ],
};

const out = path.join(root, "workers", "transform-rule.json");
writeFileSync(out, JSON.stringify(rule, null, 2) + "\n");
console.log("wrote", out);