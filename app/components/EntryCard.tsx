import type { Entry } from "@/lib/content";
import CardAuthor from "./CardAuthor";

// Card markup for blog lists. Model lists use ModelCard (community
// ratings hydrate from the API; model entries have no author diamond).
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
      {entry.excerpt && <p>{entry.excerpt}</p>}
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