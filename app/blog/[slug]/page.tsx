import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { getEntrySlugs } from "@/lib/content";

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
    <main>
      <header>
        <div className="container">
          <span className="kicker">Blog</span>
          <h1>{data.title}</h1>
        </div>
      </header>
      <section>
        <div className="container" style={{ maxWidth: 760 }}>
          <MDXRemote source={content} />
          <p style={{ marginTop: 48 }}>
            <a href="/blog">← All posts</a>
          </p>
        </div>
      </section>
    </main>
  );
}