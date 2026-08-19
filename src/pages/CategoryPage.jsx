import { useCallback, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getCategories,
  getProductsByCategory,
} from "../api/dummyJson.js";
import { useAsync } from "../hooks/useAsync.js";
import { getCategoryEmoji } from "../utils/categoryColors.js";
import ProductCard from "../components/ProductCard.jsx";
import SkeletonLoader from "../components/SkeletonLoader.jsx";
import EmptyState from "../components/EmptyState.jsx";

/**
 * CategoryPage — browse products filtered by a single category slug.
 *
 * Data sources:
 *  - `getCategories()` (one-shot) drives the sidebar / mobile pill scroller.
 *  - `getProductsByCategory(slug)` (keyed on the active slug) drives the
 *    main product grid. The useAsync effect re-runs whenever `categoryId`
 *    changes, so any pending request for the previous category is aborted.
 *
 * Layout:
 *  - md+: two columns [220px sidebar | product grid], sidebar sticks below the navbar.
 *  - mobile: horizontal pill scroller at the top, product grid below.
 */
function CategoryPage() {
  const { categoryId } = useParams();

  const fetchCategories = useCallback(
    ({ signal }) => getCategories({ signal }),
    [],
  );
  const fetchProducts = useCallback(
    ({ signal }) => getProductsByCategory(categoryId, { signal }),
    [categoryId],
  );

  const {
    data: categoriesData,
    loading: categoriesLoading,
    error: categoriesError,
  } = useAsync(fetchCategories, []);

  const {
    data: productsData,
    loading: productsLoading,
    error: productsError,
  } = useAsync(fetchProducts, [categoryId]);

  const categories = categoriesData ?? [];
  const products = productsData?.products ?? [];

  // Look up the active category by slug. Memoize on `categoriesData` (the
  // stable object from useAsync) rather than the derived `categories` array,
  // whose fallback `?? []` would create a fresh reference every render.
  const activeCategory = useMemo(
    () => (categoriesData ?? []).find((c) => c.slug === categoryId),
    [categoriesData, categoryId],
  );

  const categoryKnown =
    !categoriesLoading && !categoriesError && categories.length > 0;
  const categoryNotFound = categoryKnown && !activeCategory;

  return (
    <div className="mx-auto max-w-7xl px-4 py-4 md:py-6">
      <div className="md:grid md:grid-cols-[220px_1fr] md:gap-6">
        {/* ---------- Categories (sidebar on md+, horizontal scroller below) ---------- */}
        <aside
          aria-label="Categories"
          className="md:sticky md:top-20 md:self-start"
        >
          {/* Mobile: horizontal pill scroller */}
          <div className="md:hidden">
            {categoriesLoading ? (
              <div
                className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-2"
                aria-hidden="true"
              >
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="skeleton-shimmer h-9 w-24 shrink-0 rounded-full"
                  />
                ))}
              </div>
            ) : categoriesError ? (
              <p className="text-xs text-red-600">
                Couldn{"\u2019"}t load categories.
              </p>
            ) : (
              <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-2">
                {categories.map((c) => {
                  const isActive = c.slug === categoryId;
                  return (
                    <Link
                      key={c.slug}
                      to={`/category/${c.slug}`}
                      aria-current={isActive ? "page" : undefined}
                      className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
                        isActive
                          ? "bg-violet-600 text-white shadow"
                          : "border border-gray-200 bg-white text-gray-700 hover:border-violet-300"
                      }`}
                    >
                      <span className="mr-1" aria-hidden="true">
                        {getCategoryEmoji(c.slug)}
                      </span>
                      {c.name}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Desktop: vertical rounded card */}
          <nav
            className="hidden overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm md:block"
            aria-label="Category list"
          >
            {categoriesLoading ? (
              <div className="space-y-2 p-3" aria-hidden="true">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="skeleton-shimmer h-9 w-full rounded-lg"
                  />
                ))}
              </div>
            ) : categoriesError ? (
              <p className="p-4 text-sm text-red-600">
                Couldn{"\u2019"}t load categories.
              </p>
            ) : (
              <ul>
                {categories.map((c) => {
                  const isActive = c.slug === categoryId;
                  return (
                    <li key={c.slug}>
                      <Link
                        to={`/category/${c.slug}`}
                        aria-current={isActive ? "page" : undefined}
                        className={`flex w-full items-center gap-2 px-3 py-2.5 text-sm transition ${
                          isActive
                            ? "border-l-4 border-violet-600 bg-violet-50 font-bold text-violet-800"
                            : "border-l-4 border-transparent text-gray-700 hover:bg-gray-50"
                        }`}
                      >
                        <span className="text-lg" aria-hidden="true">
                          {getCategoryEmoji(c.slug)}
                        </span>
                        <span className="truncate">{c.name}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </nav>
        </aside>

        {/* ---------- Main product area ---------- */}
        <section aria-label="Products">
          {categoryNotFound ? (
            <EmptyState
              icon={"\u{1F50D}"}
              title="Category not found"
              message="We couldn't find this category. Browse our other collections instead."
              actionLabel="Back to home"
              actionTo="/"
            />
          ) : productsLoading ? (
            <div>
              <div
                className="skeleton-shimmer mb-4 h-7 w-56 rounded-md"
                aria-hidden="true"
              />
              <SkeletonLoader variant="card" count={8} />
            </div>
          ) : productsError ? (
            <EmptyState
              icon={"\u{26A0}\u{FE0F}"}
              title="Couldn't load products"
              message={
                productsError?.message ||
                "Something went wrong. Please refresh the page."
              }
            />
          ) : (
            <>
              <div className="mb-4 flex items-baseline gap-2">
                <h1 className="text-xl font-bold text-gray-900 md:text-2xl">
                  {activeCategory?.name ?? categoryId}
                </h1>
                <span className="text-sm text-gray-500">
                  {"\u00B7"} {products.length}{" "}
                  {products.length === 1 ? "product" : "products"}
                </span>
              </div>

              {products.length === 0 ? (
                <EmptyState
                  icon={"\u{1F4E6}"}
                  title="Nothing here yet"
                  message="No products available in this category."
                  actionLabel="Back to home"
                  actionTo="/"
                />
              ) : (
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
                  {products.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}

export default CategoryPage;
