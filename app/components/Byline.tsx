export default function Byline({
  author,
  date,
  prefix = "By ",
}: {
  author?: string;
  date?: string | Date;
  /** text before the @login; comments pass "" to drop the "By" */
  prefix?: string;
}) {
  // frontmatter dates parse as UTC midnight; format in UTC to avoid
  // timezone shifting the displayed day.
  const formatted =
    date instanceof Date
      ? date.toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
          timeZone: "UTC",
        })
      : date;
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
          />
          {prefix}
          <strong>@{author}</strong>
        </span>
      )}
      {author && formatted && <span className="byline-sep"> · </span>}
      {formatted && <time>{formatted}</time>}
    </p>
  );
}