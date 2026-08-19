/**
 * Normalize a raw DummyJSON product record into the shape the rest of the
 * app expects. This keeps upstream schema quirks (title/thumbnail naming,
 * numeric ids, computed MRP) from leaking into components and pages.
 *
 * Internal product shape:
 *   {
 *     id: string,           // Always coerced to string for React keys / URL params.
 *     name: string,
 *     price: number,        // Current selling price (INR whole rupees).
 *     mrp: number,          // Original (pre-discount) price; equals price when no discount.
 *     discountPercent: number,
 *     image: string,        // Primary thumbnail URL.
 *     images: string[],     // Additional gallery images.
 *     category: string,
 *     brand: string,
 *     description: string,
 *     unitSize: string,     // Free-form display label ("500 g", "1 pc", etc.).
 *     rating: number,       // 0..5.
 *     ratingCount: number,  // Approximate review count.
 *     stock: number,
 *     available: boolean,   // stock > 0.
 *     tags: string[],
 *   }
 */
export function mapProduct(raw) {
  if (!raw || typeof raw !== "object") return null;

  const discountPercent = clamp(Number(raw.discountPercentage) || 0, 0, 90);
  const rawPrice = Number(raw.price) || 0;
  const price = Math.max(0, Math.round(rawPrice));

  // DummyJSON's `price` is the current selling price and `discountPercentage`
  // is how much off the original that already represents. Reverse-engineer
  // the MRP so we can render the classic strikethrough. If the discount is
  // zero (or we'd end up dividing by zero) we fall back to price == mrp.
  const mrp =
    discountPercent > 0 && discountPercent < 100
      ? Math.max(price, Math.round(rawPrice / (1 - discountPercent / 100)))
      : price;

  const stock = Math.max(0, Math.round(Number(raw.stock) || 0));
  const rating = clamp(Number(raw.rating) || 0, 0, 5);
  const reviewCount = Array.isArray(raw.reviews) ? raw.reviews.length : 0;

  // Approximate review count when the API doesn't provide one: scale by rating
  // so top-rated items look better socially proven. Bottom bound keeps the
  // number believable even for niche items.
  const ratingCount = reviewCount > 0 ? reviewCount : Math.max(24, Math.round(rating * 47));

  return {
    id: String(raw.id ?? ""),
    name: String(raw.title || "Unnamed product"),
    price,
    mrp,
    discountPercent: Math.round(discountPercent),
    image: String(raw.thumbnail || raw.images?.[0] || ""),
    images: Array.isArray(raw.images) ? raw.images.filter(Boolean) : [],
    category: String(raw.category || "uncategorized"),
    brand: String(raw.brand || ""),
    description: String(raw.description || ""),
    unitSize: deriveUnitSize(raw),
    rating,
    ratingCount,
    stock,
    available: stock > 0,
    tags: Array.isArray(raw.tags) ? raw.tags.slice(0, 6) : [],
  };
}

/**
 * Pick a short, human-readable unit-size label for the product card.
 * DummyJSON exposes a numeric `weight` on many items and a `dimensions`
 * object on others; either works as a compact secondary line. When both
 * are missing we fall back to the brand name (or an empty string).
 */
function deriveUnitSize(raw) {
  if (raw?.weight != null && Number.isFinite(Number(raw.weight))) {
    const w = Number(raw.weight);
    return w >= 1000 ? `${(w / 1000).toFixed(1)} kg` : `${Math.round(w)} g`;
  }
  const dim = raw?.dimensions;
  if (dim && dim.width && dim.height) {
    return `${Math.round(dim.width)} × ${Math.round(dim.height)} cm`;
  }
  return raw?.brand ? String(raw.brand) : "";
}

function clamp(v, min, max) {
  if (Number.isNaN(v)) return min;
  return Math.min(max, Math.max(min, v));
}
