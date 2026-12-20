export default function CardAuthor({ author }: { author?: string }) {
  // Top slot of model/blog cards: author avatar + handle. Posts without an
  // author fall back to the brand diamond so the card never looks broken.
  if (!author)
    return (
      <img className="diamond-icon" src="/ap_logo_diamond.png" alt="" />
    );
  return (
    <span className="card-author">
      <img
        src={`https://github.com/${author}.png?size=64`}
        alt=""
        width={28}
        height={28}
      />
      @{author}
    </span>
  );
}