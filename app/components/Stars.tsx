// Read-only star display with half-star support — the one star renderer for
// cards, review pages, and the portal preview. Pure markup (no hooks), so it
// works in both server and client component trees. Gold fill matches the
// interactive .star.on treatment (gold with an ink outline).

export default function Stars({
  value,
  size = "md",
}: {
  value: number;
  size?: "sm" | "md";
}) {
  const v = Math.max(0, Math.min(5, Math.round(value * 2) / 2));
  return (
    <span
      className={size === "sm" ? "stars-display sm" : "stars-display"}
      role="img"
      aria-label={`${value.toFixed(1)} out of 5 stars`}
    >
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, v - i));
        return (
          <span className="star-slot" key={i} aria-hidden="true">
            <span className="star-base">★</span>
            {fill > 0 && (
              <span className="star-fill" style={{ width: `${fill * 100}%` }}>
                ★
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}