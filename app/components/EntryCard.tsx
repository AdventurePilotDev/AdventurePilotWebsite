import type { Entry } from "@/lib/content";
import CardAuthor from "./CardAuthor";

// Single card markup for every list: home teasers, /models, /blog.
export default function EntryCard({
  entry,
  kind,
  reveal = false,
}: {
  entry: Entry;
  kind: "models" | "blog";
  reveal?: boolean;
}) {
  return (
    <a
      className={reveal ? "card reveal" : "card"}
      href={`/${kind}/${entry.slug}`}
    >
      <CardAuthor author={entry.author} />
      <h3>{entry.title}</h3>
      {kind === "models" && typeof entry.rating === "number" && (
        <div className="card-stars">
          {"★".repeat(entry.rating)}
          <span className="star-off">{"★".repeat(5 - entry.rating)}</span>
        </div>
      )}
      <p>{entry.excerpt}</p>
      {entry.tags && entry.tags.length > 0 && (
        <div className="tag-row card-tags">
          {entry.tags.map((t) => (
            <span className="tag-chip" key={t}>
              {t}
            </span>
          ))}
        </div>
      )}
      <span className="meta">
        {kind === "models" ? "MODEL" : "POST"} · {entry.date || "LOREM"}
      </span>
    </a>
  );
}