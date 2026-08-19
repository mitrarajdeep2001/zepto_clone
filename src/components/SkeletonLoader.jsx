/**
 * SkeletonLoader — placeholder loading component.
 *
 * Renders shimmering blocks that approximate the shape of the eventual
 * content while data is loading. Uses the shared `.skeleton-shimmer`
 * animation utility so the effect is consistent across variants and
 * automatically respects `prefers-reduced-motion`.
 *
 * Props:
 *  - variant: "card" | "list" | "banner" | "text" (default "card")
 *  - count: number of skeleton copies to render (default 1)
 */
function SkeletonBlock({ variant }) {
  switch (variant) {
    case "list":
      return (
        <div className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-3">
          <div className="skeleton-shimmer h-16 w-16 rounded-xl" />
          <div className="flex-1 space-y-2">
            <div className="skeleton-shimmer h-4 w-3/4 rounded-md" />
            <div className="skeleton-shimmer h-3 w-1/2 rounded-md" />
            <div className="skeleton-shimmer h-3 w-1/3 rounded-md" />
          </div>
        </div>
      );

    case "banner":
      return (
        <div className="skeleton-shimmer h-40 w-full rounded-3xl md:h-56" />
      );

    case "text":
      return (
        <div className="space-y-2">
          <div className="skeleton-shimmer h-3 w-full rounded-md" />
          <div className="skeleton-shimmer h-3 w-5/6 rounded-md" />
          <div className="skeleton-shimmer h-3 w-2/3 rounded-md" />
        </div>
      );

    case "card":
    default:
      return (
        <div className="space-y-3 rounded-2xl border border-gray-100 bg-white p-3">
          <div className="skeleton-shimmer aspect-square w-full rounded-xl" />
          <div className="skeleton-shimmer h-3 w-1/3 rounded-md" />
          <div className="skeleton-shimmer h-4 w-3/4 rounded-md" />
          <div className="skeleton-shimmer h-3 w-1/2 rounded-md" />
          <div className="flex items-center justify-between gap-2">
            <div className="skeleton-shimmer h-4 w-1/3 rounded-md" />
            <div className="skeleton-shimmer h-8 w-16 rounded-lg" />
          </div>
        </div>
      );
  }
}

function SkeletonLoader({ variant = "card", count = 1 }) {
  const safeCount = Math.max(1, Number(count) || 1);
  const items = Array.from({ length: safeCount });

  const wrapperClass =
    variant === "card" && safeCount > 1
      ? "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3"
      : "space-y-3";

  return (
    <div className={wrapperClass} role="status" aria-label="Loading">
      {items.map((_, i) => (
        <SkeletonBlock key={i} variant={variant} />
      ))}
    </div>
  );
}

export default SkeletonLoader;
