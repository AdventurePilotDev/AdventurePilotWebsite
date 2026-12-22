import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getEntrySlugs, getEntryMdx } from "@/lib/content";
import { mdToHtml } from "@/lib/review";
import {
  RATING_CATEGORIES,
  parseCategoryRatings,
  overallRating,
} from "@/lib/ratings";
import ReviewView from "../../components/ReviewView";
import Byline from "../../components/Byline";
import Comments from "../../components/Comments";
import EditEntryLink from "../../components/EditEntryLink";

export function generateStaticParams() {
  const slugs = getEntrySlugs("models");
  // Next's export mode errors on an empty params array; emit one sentinel
  // (the page 404s it) so an empty collection still builds.
  return slugs.length > 0
    ? slugs.map((slug) => ({ slug }))
    : [{ slug: "placeholder" }];
}

// section order + headings come from the shared category list so the review
// page, portal form, and filters can never drift apart; summary is prose-only
const FIELD_LABELS: [string, string][] = [
  ...RATING_CATEGORIES.map((c) => [c.key, c.heading] as [string, string]),
  ["summary", "Summary"],
];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = getEntryMdx("models", slug);
  if (!entry) return {};
  const title =
    typeof entry.data.title === "string" ? entry.data.title : slug;
  const description =
    typeof entry.data.excerpt === "string" ? entry.data.excerpt : undefined;
  return {
    title,
    description,
    alternates: { canonical: `/models/${slug}` },
    openGraph: { type: "article", title, description, url: `/models/${slug}` },
  };
}

export default async function ModelPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const file = path.join(process.cwd(), "content", "models", `${slug}.mdx`);
  if (!fs.existsSync(file)) notFound();

  const { data, content } = matter(fs.readFileSync(file, "utf8"));

  const structured = FIELD_LABELS.some(
    ([k]) => typeof data[k] === "string" && (data[k] as string).trim() !== ""
  );

  const ratings = parseCategoryRatings(data);
  const legacy =
    typeof data.rating === "number" ? (data.rating as number) : null;
  const overall = overallRating(ratings) ?? legacy;
  const categoryRatings: { label: string; rating: number }[] = [];
  for (const c of RATING_CATEGORIES) {
    const r = ratings[c.key];
    if (typeof r === "number") categoryRatings.push({ label: c.label, rating: r });
  }

  return (
    <main className="detail">
      <header>
        <div className="container">
          <span className="kicker">Model</span>
          <h1>{data.title}</h1>
          <Byline
            author={typeof data.author === "string" ? data.author : undefined}
            date={data.date}
            updated={typeof data.updated === "string" ? data.updated : undefined}
          />
          <p className="edit-row">
            <EditEntryLink
              kind="models"
              slug={slug}
              author={typeof data.author === "string" ? data.author : undefined}
            />
          </p>
        </div>
      </header>
      <section>
        <div className="container" style={{ maxWidth: 760 }}>
          {structured ? (
            <ReviewView
              overall={overall}
              categoryRatings={categoryRatings}
              sections={FIELD_LABELS.map(([k, label]) => ({
                label,
                md: String(data[k] ?? ""),
              }))}
            />
          ) : (
            <div
              className="md-body"
              dangerouslySetInnerHTML={{ __html: mdToHtml(content) }}
            />
          )}
          <Comments kind="models" slug={slug} />
          <p className="back-link-row">
            <a className="back-link" href="/models">
              ← All models
            </a>
          </p>
        </div>
      </section>
    </main>
  );
}