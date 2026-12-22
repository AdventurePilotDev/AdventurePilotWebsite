"use client";

function formatDate(value: string | Date): string {
  // frontmatter dates parse as UTC midnight; format in UTC to avoid
  // timezone shifting the displayed day. Unparseable strings pass through.
  const d = value instanceof Date ? value : new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

export default function Byline({
  author,
  date,
  updated,
  prefix = "By ",
}: {
  author?: string;
  date?: string | Date;
  /** set when an edit has merged: renders "· updated <date>" */
  updated?: string | Date;
  /** text before the @login; comments pass "" to drop the "By" */
  prefix?: string;
}) {
  const formatted = date ? formatDate(date) : date;
  const updatedFormatted = updated ? formatDate(updated) : updated;
  if (!author && !formatted) return null;
  return (
    <p className="byline">
      {author && (
        <span className="byline-author">
          <img
            className="byline-avatar"
            src={`https://github.com/${author}.png?size=64`}
            alt=""
            width={24}
            height={24}
            // deleted/renamed-away accounts 404 here; drop the img, keep the
            // login text (the log key is the immutable login, not the avatar)
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
          {prefix}
          <strong>@{author}</strong>
        </span>
      )}
      {author && formatted && <span className="byline-sep"> · </span>}
      {formatted && <time>{formatted}</time>}
      {formatted && updatedFormatted && (
        // one unit so the wrap never orphans "updated" from its date
        <span className="byline-updated">
          <span className="byline-sep"> · </span>updated{" "}
          <time>{updatedFormatted}</time>
        </span>
      )}
    </p>
  );
}