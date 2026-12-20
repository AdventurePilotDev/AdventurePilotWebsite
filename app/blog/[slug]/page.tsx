import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { notFound } from "next/navigation";
import { getEntrySlugs } from "@/lib/content";
import { mdToHtml } from "@/lib/review";
import Byline from "../../components/Byline";

export function generateStaticParams() {
  return getEntrySlugs("blog").map((slug) => ({ slug }));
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

  return (
    <main className="detail">
      <header>
        <div className="container">
          <span className="kicker">Blog</span>
          <h1>{data.title}</h1>
          <Byline
            author={typeof data.author === "string" ? data.author : undefined}
            date={data.date}
          />
        </div>
      </header>
      <section>
        <div className="container" style={{ maxWidth: 760 }}>
          <div
            className="md-body"
            dangerouslySetInnerHTML={{ __html: mdToHtml(content) }}
          />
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