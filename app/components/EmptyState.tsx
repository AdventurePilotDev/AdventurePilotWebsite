export default function EmptyState({
  heading,
  body,
  linkHref,
  linkLabel,
}: {
  heading: string;
  body: string;
  linkHref: string;
  linkLabel: string;
}) {
  return (
    <div className="blog-empty reveal">
      <span className="diamond-lg" />
      <h3>{heading}</h3>
      <p>{body}</p>
      <a href={linkHref}>{linkLabel}</a>
    </div>
  );
}