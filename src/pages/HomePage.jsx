import { useCallback, useMemo } from "react";
import BannerCarousel from "../components/BannerCarousel.jsx";
import CategoryCard from "../components/CategoryCard.jsx";
import ProductCard from "../components/ProductCard.jsx";
import SkeletonLoader from "../components/SkeletonLoader.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { banners } from "../data/banners.js";
import {
  getCategories,
  getProducts,
} from "../api/dummyJson.js";
import { useAsync } from "../hooks/useAsync.js";

/**
 * HomePage — the landing page for the quick-commerce app.
 *
 * Layout, top to bottom:
 *   1. Mobile-only delivery hero band (violet-fuchsia gradient).
 *   2. BannerCarousel driven by the static `banners` data.
 *   3. Shop by Category — horizontal scroller on mobile, 5-column grid on lg+.
 *   4. Bestsellers — the top-rated slice of a 20-product fetch.
 *   5. Recommended for you — the remaining products from the same fetch.
 *
 * Categories and products are loaded concurrently via the useAsync hook.
 * Each section handles its own loading / error / success state so a slow
 * or failing endpoint doesn't blank out the rest of the page.
 */
function HomePage() {
  const fetchCategories = useCallback(
    ({ signal }) => getCategories({ signal }),
    [],
  );
  const fetchProducts = useCallback(
    ({ signal }) => getProducts({ limit: 20, signal }),
    [],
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
  } = useAsync(fetchProducts, []);

  // Sort by rating descending, top 10 → Bestsellers. Everything after → Recommended.
  // Memoize on `productsData` (the stable object from useAsync) rather than a
  // derived array — otherwise the fallback `?? []` creates a fresh reference
  // every render and defeats the memo.
  const { bestsellers, recommended } = useMemo(() => {
    const list = productsData?.products ?? [];
    const sorted = [...list].sort(
      (a, b) => Number(b.rating || 0) - Number(a.rating || 0),
    );
    return {
      bestsellers: sorted.slice(0, 10),
      recommended: sorted.slice(10, 20),
    };
  }, [productsData]);

  const categories = categoriesData ?? [];

  return (
    <div className="mx-auto max-w-7xl">
      {/* 1. Mobile-only delivery hero band */}
      <section
        aria-label="Delivery promise"
        className="mx-3 mt-3 md:hidden"
      >
        <div className="flex items-center justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-500 p-4 shadow-lg">
          <div className="min-w-0">
            <h1 className="text-lg font-extrabold leading-tight text-white">
              Delivery in 10 min
            </h1>
            <p className="mt-1 text-xs text-white/90">
              Groceries, essentials {"\u0026"} more
            </p>
          </div>
          <span
            className="ml-3 shrink-0 text-5xl drop-shadow-md"
            aria-hidden="true"
          >
            {"\u{1F6F5}"}
          </span>
        </div>
      </section>

      {/* 2. Promotional banner carousel */}
      <section aria-label="Promotions" className="mt-3 md:mt-4">
        <BannerCarousel banners={banners} />
      </section>

      {/* 3. Shop by Category */}
      <section aria-labelledby="home-categories-heading" className="mt-6">
        <h2
          id="home-categories-heading"
          className="mb-3 px-3 text-lg font-bold text-gray-900 md:px-4 md:text-xl"
        >
          Shop by Category
        </h2>

        {categoriesLoading ? (
          <div
            className="no-scrollbar flex gap-3 overflow-x-auto px-3 pb-2 md:px-4 lg:grid lg:grid-cols-5 lg:overflow-visible"
            aria-hidden="true"
          >
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="skeleton-shimmer h-28 w-24 shrink-0 rounded-2xl md:h-32 md:w-full"
              />
            ))}
          </div>
        ) : categoriesError ? (
          <div className="px-3 md:px-4">
            <EmptyState
              icon={"\u{26A0}\u{FE0F}"}
              title="Couldn't load categories"
              message={
                categoriesError?.message ||
                "Something went wrong. Please refresh the page."
              }
            />
          </div>
        ) : (
          <div className="no-scrollbar flex gap-3 overflow-x-auto px-3 pb-2 md:px-4 lg:grid lg:grid-cols-5 lg:gap-4 lg:overflow-visible">
            {categories.map((c, i) => (
              <CategoryCard key={c.slug} category={c} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* 4. Bestsellers */}
      <section aria-labelledby="home-bestsellers-heading" className="mt-6">
        <h2
          id="home-bestsellers-heading"
          className="mb-3 px-3 text-lg font-bold text-gray-900 md:px-4 md:text-xl"
        >
          Bestsellers
        </h2>

        <div className="px-3 md:px-4">
          {productsLoading ? (
            <SkeletonLoader variant="card" count={10} />
          ) : productsError ? (
            <EmptyState
              icon={"\u{26A0}\u{FE0F}"}
              title="Couldn't load products"
              message={
                productsError?.message ||
                "Something went wrong. Please refresh the page."
              }
            />
          ) : bestsellers.length === 0 ? (
            <EmptyState
              icon={"\u{1F4E6}"}
              title="Nothing here yet"
              message="Check back soon for our top picks."
            />
          ) : (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {bestsellers.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. Recommended for you */}
      {!productsLoading && !productsError && recommended.length > 0 ? (
        <section
          aria-labelledby="home-recommended-heading"
          className="mt-6 pb-6"
        >
          <h2
            id="home-recommended-heading"
            className="mb-3 px-3 text-lg font-bold text-gray-900 md:px-4 md:text-xl"
          >
            Recommended for you
          </h2>
          <div className="px-3 md:px-4">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {recommended.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}

export default HomePage;
