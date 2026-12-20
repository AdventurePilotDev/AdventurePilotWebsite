import WipNote from "./WipNote";

export default function EmptyState({
  heading,
  linkHref,
  linkLabel,
}: {
  heading: string;
  linkHref: string;
  linkLabel: string;
}) {
  return (
    <div className="blog-empty reveal">
      <span className="diamond-lg" />
      <h3>{heading}</h3>
      <WipNote />
      <a href={linkHref}>{linkLabel}</a>
    </div>
  );
}