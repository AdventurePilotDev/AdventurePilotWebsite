export default function Byline({
  author,
  date,
}: {
  author?: string;
  date?: string | Date;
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
        <>
          By <strong>@{author}</strong>
        </>
      )}
      {author && formatted && <span className="byline-sep"> · </span>}
      {formatted && <time>{formatted}</time>}
    </p>
  );
}