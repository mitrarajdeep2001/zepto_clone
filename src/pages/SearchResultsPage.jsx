import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { searchProducts } from "../api/dummyJson.js";
import { useAsync } from "../hooks/useAsync.js";
import ProductCard from "../components/ProductCard.jsx";
import SkeletonLoader from "../components/SkeletonLoader.jsx";
import EmptyState from "../components/EmptyState.jsx";

/**
 * SearchResultsPage — server-side product search.
 *
 * Reads the query from the `q` URL parameter, trims whitespace, and issues a
 * search request to DummyJSON via useAsync. The effect is keyed on the trimmed
 * query so typing new terms in the nav bar aborts the previous in-flight
 * request and starts a fresh one.
 *
 * States rendered:
 *  - Empty query: prompt to start searching.
 *  - Loading: skeleton grid.
 *  - Error: EmptyState with the error message.
 *  - Zero results: EmptyState quoting the query.
 *  - Success: heading + count + responsive ProductCard grid.
 */
function SearchResultsPage() {
  const [searchParams] = useSearchParams();
  const rawQuery = searchParams.get("q") ?? "";
  const query = rawQuery.trim();

  const fetchResults = useCallback(
    ({ signal }) => searchProducts(query, { signal }),
    [query],
  );

  const { data, loading, error } = useAsync(fetchResults, [query]);

  // Skip the fetch entirely for empty queries: useAsync will still run, but
  // searchProducts short-circuits and returns { products: [], total: 0 }.
  if (query === "") {
    return (
      <div className="mx-auto max-w-7xl px-4 py-4 md:py-6">
        <EmptyState
          icon={"\u{1F50D}"}
          title="Start searching"
          message="Type in the search bar above to find products fast."
        />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-4 md:py-6">
        <div
          className="skeleton-shimmer mb-4 h-7 w-64 rounded-md"
          aria-hidden="true"
        />
        <SkeletonLoader variant="card" count={8} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-4 md:py-6">
        <EmptyState
          icon={"\u{26A0}\u{FE0F}"}
          title="Search failed"
          message={
            error?.message || "Something went wrong. Please try again."
          }
        />
      </div>
    );
  }

  const products = data?.products ?? [];

  if (products.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-4 md:py-6">
        <EmptyState
          icon={"\u{1F50D}"}
          title="No results"
          message={`We couldn't find products matching "${query}". Try a different keyword.`}
          actionLabel="Browse home"
          actionTo="/"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-4 md:py-6">
      <header className="mb-4">
        <h1 className="text-lg font-bold text-gray-900 md:text-xl">
          Results for {"\u201C"}
          {query}
          {"\u201D"}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          {products.length} {products.length === 1 ? "item" : "items"}
        </p>
      </header>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}

export default SearchResultsPage;
