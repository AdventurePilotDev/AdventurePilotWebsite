import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

export type Entry = {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  rating?: number;
  author?: string;
  tags?: string[];
};

function contentDir(kind: string): string {
  return path.join(process.cwd(), "content", kind);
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
      return {
        slug: f.replace(/\.mdx$/, ""),
        title: String(data.title ?? f),
        date:
          data.date instanceof Date
            ? data.date.toISOString().slice(0, 10)
            : String(data.date ?? ""),
        excerpt: String(data.excerpt ?? content.trim().slice(0, 140)),
        rating: typeof data.rating === "number" ? data.rating : undefined,
        author: typeof data.author === "string" ? data.author : undefined,
        tags: Array.isArray(data.tags)
          ? (data.tags as unknown[]).map(String)
          : undefined,
      };
    })
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}