import { Link } from "react-router-dom";
import {
  getCategoryEmoji,
  getCategoryPalette,
} from "../utils/categoryColors.js";

/**
 * CategoryCard — gradient tile with an emoji glyph used in the home
 * feed's horizontal category rail.
 *
 * Props:
 *  - category: { slug, name } (new API shape) or { id, name } (legacy
 *    shape). We prefer `slug` when present and fall back to `id`.
 *  - index: number — used to deterministically pick a palette color from
 *    getCategoryPalette so the tile color stays stable across renders.
 */
function CategoryCard({ category, index = 0 }) {
  if (!category) return null;

  const slug = String(category.slug ?? category.id ?? "");
  const name = category.name ?? slug;
  const palette = getCategoryPalette(index);
  const emoji = getCategoryEmoji(slug);

  return (
    <Link
      to={`/category/${slug}`}
      aria-label={`Browse ${name}`}
      className="group flex w-24 shrink-0 flex-col items-center gap-2 md:w-28"
    >
      <div
        className={`flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br ${palette.tile} shadow-sm ring-1 ${palette.ring} transition-transform duration-200 group-hover:scale-105 group-hover:shadow-md md:h-28 md:w-28`}
      >
        <span
          className="text-4xl transition-transform duration-200 group-hover:scale-110 md:text-5xl"
          aria-hidden="true"
        >
          {emoji}
        </span>
      </div>
      <span
        className={`line-clamp-2 text-center text-xs font-medium leading-tight md:text-sm ${palette.accent}`}
      >
        {name}
      </span>
    </Link>
  );
}

export default CategoryCard;
