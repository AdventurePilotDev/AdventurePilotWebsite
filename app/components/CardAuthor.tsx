export default function CardAuthor({ author }: { author?: string }) {
  if (!author) return null;
  return (
    <span className="card-author">
      <img
        src={`https://github.com/${author}.png?size=64`}
        alt=""
        width={18}
        height={18}
      />
      @{author}
    </span>
  );
}