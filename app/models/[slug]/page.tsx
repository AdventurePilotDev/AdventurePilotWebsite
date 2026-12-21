import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { notFound } from "next/navigation";
import { getEntrySlugs } from "@/lib/content";
import { mdToHtml } from "@/lib/review";
import ReviewView from "../../components/ReviewView";
import Byline from "../../components/Byline";
import Comments from "../../components/Comments";

export function generateStaticParams() {
  const slugs = getEntrySlugs("models");
  // Next's export mode errors on an empty params array; emit one sentinel
  // (the page 404s it) so an empty collection still builds.
  return slugs.length > 0
    ? slugs.map((slug) => ({ slug }))
    : [{ slug: "placeholder" }];
}

const FIELD_LABELS: [string, string][] = [
  ["lateral", "Lateral performance (steering)"],
  [
    "longitudinal",
    "Longitudinal performance (acceleration, braking, maintaining speed, cut-in performance)",
  ],
  ["traffic", "Traffic light and stop sign handling"],
  ["summary", "Summary"],
];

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

  return (
    <main className="detail">
      <header>
        <div className="container">
          <span className="kicker">Model</span>
          <h1>{data.title}</h1>
          <Byline
            author={typeof data.author === "string" ? data.author : undefined}
            date={data.date}
          />
        </div>
      </header>
      <section>
        <div className="container" style={{ maxWidth: 760 }}>
          {structured ? (
            <ReviewView
              rating={typeof data.rating === "number" ? data.rating : null}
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