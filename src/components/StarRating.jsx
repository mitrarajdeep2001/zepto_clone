/**
 * StarRating — compact rating display used across the product-facing UI.
 *
 * Two visual variants:
 *  - "pill" (default): the emerald star-badge that sits on top of a
 *    product card image, following the standard Zepto / Blinkit style.
 *  - "inline": plain text with an amber star, for use in the body of a
 *    product detail page where the badge treatment would be too loud.
 *
 * Props:
 *  - rating: number between 0 and 5. Anything <= 0 causes the component
 *    to render nothing so callers can safely pass unknown ratings.
 *  - count: optional integer review count.
 *  - size: "sm" | "md" (default "sm"). Only affects text sizing.
 *  - variant: "pill" | "inline" (default "pill").
 */
function StarRating({ rating, count, size = "sm", variant = "pill" }) {
  const numericRating = Number(rating);
  if (!Number.isFinite(numericRating) || numericRating <= 0) return null;

  const rounded = numericRating.toFixed(1);
  const showCount = count !== undefined && count !== null && Number(count) > 0;

  if (variant === "inline") {
    const textSize = size === "md" ? "text-sm" : "text-xs";
    return (
      <span className={`inline-flex items-center gap-1 ${textSize} text-gray-600`}>
        <span className="text-amber-500" aria-hidden="true">
          {"\u{2605}"}
        </span>
        <span className="tabular-nums font-medium">{rounded}</span>
        {showCount ? (
          <span className="text-gray-400">({count})</span>
        ) : null}
      </span>
    );
  }

  // Pill variant (default) — emerald badge for product cards.
  const textSize = size === "md" ? "text-xs md:text-sm" : "text-[10px] md:text-xs";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md bg-emerald-500 px-1.5 py-0.5 ${textSize} font-bold text-white`}
      aria-label={`Rated ${rounded} out of 5${showCount ? `, ${count} reviews` : ""}`}
    >
      <span aria-hidden="true">{"\u{2605}"}</span>
      <span className="tabular-nums">{rounded}</span>
      {showCount ? (
        <span className="opacity-80 font-semibold">({count})</span>
      ) : null}
    </span>
  );
}

export default StarRating;
