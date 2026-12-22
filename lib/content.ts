import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import {
  parseCategoryRatings,
  overallRating,
  type CategoryRatings,
} from "./ratings";

export type Entry = {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  /** per-category ratings from frontmatter (rating_<key>), when present */
  ratings?: CategoryRatings;
  /** computed overall: category average, or legacy scalar `rating` fallback */
  overall?: number | null;
  author?: string;
  tags?: string[];
};

function contentDir(kind: string): string {
  return path.join(process.cwd(), "content", kind);
}

/**
 * Raw frontmatter + body for one entry, or null when missing. Used by the
 * detail pages' generateMetadata; the slug guard keeps the path inside the
 * content dir even though static export never runs this at request time.
 */
export function getEntryMdx(
  kind: "models" | "blog",
  slug: string
): { data: Record<string, unknown>; content: string } | null {
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  const file = path.join(contentDir(kind), `${slug}.mdx`);
  if (!fs.existsSync(file)) return null;
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  return { data: data as Record<string, unknown>, content };
}

export function getEntrySlugs(kind: "models" | "blog"): string[] {
  const dir = contentDir(kind);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => f.replace(/\.mdx$/, ""));
}

export function getEntries(kind: "models" | "blog"): Entry[] {
  const dir = contentDir(kind);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => {
      const raw = fs.readFileSync(path.join(dir, f), "utf8");
      const { data, content } = matter(raw);
      const ratings = parseCategoryRatings(data);
      const legacy =
        typeof data.rating === "number" ? (data.rating as number) : null;
      return {
        slug: f.replace(/\.mdx$/, ""),
        title: String(data.title ?? f),
        date:
          data.date instanceof Date
            ? data.date.toISOString().slice(0, 10)
            : String(data.date ?? ""),
        excerpt: String(data.excerpt ?? content.trim().slice(0, 140)),
        ratings: Object.keys(ratings).length > 0 ? ratings : undefined,
        overall: overallRating(ratings) ?? legacy,
        author: typeof data.author === "string" ? data.author : undefined,
        tags: Array.isArray(data.tags)
          ? (data.tags as unknown[]).map(String)
          : undefined,
      };
    })
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}