import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getEntrySlugs, getEntryMdx } from "@/lib/content";
import { mdToHtml } from "@/lib/review";
import Byline from "../../components/Byline";
import Comments from "../../components/Comments";
import EditEntryLink from "../../components/EditEntryLink";
import LikeButton from "../../components/LikeButton";
import ShareCard from "../../components/ShareCard";

export function generateStaticParams() {
  const slugs = getEntrySlugs("blog");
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
  const entry = getEntryMdx("blog", slug);
  if (!entry) return {};
  const title =
    typeof entry.data.title === "string" ? entry.data.title : slug;
  const description =
    typeof entry.data.excerpt === "string" ? entry.data.excerpt : undefined;
  return {
    title,
    description,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: { type: "article", title, description, url: `/blog/${slug}` },
  };
}

export default async function BlogPost({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const file = path.join(process.cwd(), "content", "blog", `${slug}.mdx`);
  if (!fs.existsSync(file)) notFound();

  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  const title = typeof data.title === "string" ? data.title : slug;

  return (
    <main className="detail">
      <header>
        <div className="container">
          <span className="kicker">Blog</span>
          <h1>{title}</h1>
          <div className="post-meta-row">
            <Byline
              author={typeof data.author === "string" ? data.author : undefined}
              date={data.date}
              updated={typeof data.updated === "string" ? data.updated : undefined}
            />
          </div>
          <div className="engagement-row" role="group" aria-label="Post engagement">
            <LikeButton slug={slug} />
            <ShareCard slug={slug} title={title} />
          </div>
          <p className="edit-row">
            <EditEntryLink
              kind="blog"
              slug={slug}
              author={typeof data.author === "string" ? data.author : undefined}
            />
          </p>
        </div>
      </header>
      <section>
        <div className="container" style={{ maxWidth: 760 }}>
          <div
            className="md-body"
            dangerouslySetInnerHTML={{ __html: mdToHtml(content) }}
          />
          <Comments kind="blog" slug={slug} />
          <p className="back-link-row">
            <a className="back-link" href="/blog">
              ← All posts
            </a>
          </p>
        </div>
      </section>
    </main>
  );
}