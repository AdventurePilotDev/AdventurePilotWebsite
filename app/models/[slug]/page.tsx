import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getEntrySlugs, getEntryMdx } from "@/lib/content";
import Byline from "../../components/Byline";
import Comments from "../../components/Comments";
import RatingPanel from "../../components/RatingPanel";

export function generateStaticParams() {
  const slugs = getEntrySlugs("models");
  // Next's export mode errors on an empty params array; emit one sentinel
  // (the page 404s it) so an empty collection still builds.
  return slugs.length > 0
    ? slugs.map((slug) => ({ slug }))
    : [{ slug: "placeholder" }];
}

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

// Under the community-ratings paradigm a model page is catalog data plus
// live community scores — no prose sections, no single author byline.
export default async function ModelPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const file = path.join(process.cwd(), "content", "models", `${slug}.mdx`);
  if (!fs.existsSync(file)) notFound();

  const { data } = matter(fs.readFileSync(file, "utf8"));

  return (
    <main className="detail">
      <header>
        <div className="container">
          <span className="kicker">Model</span>
          <h1>{data.title}</h1>
          <Byline date={data.date} />
        </div>
      </header>
      <section>
        <div className="container" style={{ maxWidth: 760 }}>
          <RatingPanel slug={slug} />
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