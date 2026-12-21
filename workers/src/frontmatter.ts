// Minimal MDX frontmatter parser + serializer for the portal edit flow.
// gray-matter is a Node library and can't run in the Worker, so this covers
// exactly the shapes the site produces (and tolerates by hand): single-line
// `key: value` pairs where the value is a JSON string/number/array or a raw
// YAML-ish scalar. The Next build side keeps using gray-matter; nothing here
// needs to match its full YAML surface.

export type FmValue = string | number | string[];
export type Frontmatter = Record<string, FmValue>;

export function parseMdx(raw: string): { fm: Frontmatter; body: string } {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { fm: {}, body: raw };
  const fm: Frontmatter = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z][\w-]*):(.*)$/);
    if (!kv) continue;
    const value = kv[2].trim();
    if (!value) continue;
    try {
      const parsed: unknown = JSON.parse(value);
      if (
        typeof parsed === "string" ||
        typeof parsed === "number" ||
        (Array.isArray(parsed) &&
          parsed.every((x) => typeof x === "string"))
      ) {
        fm[kv[1]] = parsed as FmValue;
        continue;
      }
    } catch {
      /* raw scalar below */
    }
    fm[kv[1]] = value;
  }
  return { fm, body: m[2].replace(/\s+$/, "") };
}

/**
 * Serialize frontmatter fields back to `key: value` lines. Strings and
 * arrays go through JSON.stringify (always valid YAML), numbers stay bare.
 * Empty strings/null/undefined are dropped so cleared sections disappear.
 * Insertion order is preserved — callers pass fields in display order.
 */
export function renderFrontmatter(fields: Record<string, unknown>): string[] {
  return Object.entries(fields)
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(([k, v]) =>
      typeof v === "number" ? `${k}: ${v}` : `${k}: ${JSON.stringify(v)}`
    );
}

export function renderMdx(fmLines: string[], body: string | null): string {
  const parts = ["---", ...fmLines, "---"];
  if (body !== null && body.trim()) parts.push("", body);
  return parts.join("\n") + "\n";
}