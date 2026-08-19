import { mapProduct } from "../utils/mapProduct.js";

/**
 * Thin fetch client for https://dummyjson.com — a free e-commerce sandbox API
 * that provides ~200 products across 20+ categories, with images, prices,
 * discount percentages, ratings, and stock information.
 *
 * No authentication required. All responses are JSON. Each function accepts
 * an optional `signal` (AbortSignal) so callers can cancel in-flight requests
 * on unmount.
 *
 * All product data returned by this module is normalized to the app's
 * internal shape via `mapProduct`, so consumers work with a single
 * consistent product model regardless of the upstream schema.
 */

const BASE_URL = "https://dummyjson.com";

/** Internal helper: fetch JSON and surface HTTP errors as thrown Errors. */
async function jsonFetch(url, { signal } = {}) {
  const res = await fetch(url, { signal, headers: { Accept: "application/json" } });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText} for ${url}`);
  }
  return res.json();
}

/**
 * Get the paginated product catalog.
 * DummyJSON's default limit is 30; we fetch a larger page by default so the
 * home screen and category screens have plenty to show.
 */
export async function getProducts({ limit = 100, skip = 0, signal } = {}) {
  const url = `${BASE_URL}/products?limit=${limit}&skip=${skip}`;
  const data = await jsonFetch(url, { signal });
  return {
    products: (data.products || []).map(mapProduct).filter(Boolean),
    total: Number(data.total) || 0,
    skip: Number(data.skip) || 0,
    limit: Number(data.limit) || 0,
  };
}

/** Fetch a single product by numeric id (also accepts a string that parses). */
export async function getProductById(id, { signal } = {}) {
  const data = await jsonFetch(`${BASE_URL}/products/${encodeURIComponent(id)}`, {
    signal,
  });
  return mapProduct(data);
}

/**
 * Fetch the list of categories. DummyJSON has been through a few schema
 * changes here — historically it returned an array of slug strings, and more
 * recently returns objects `{ slug, name, url }`. This function normalizes
 * both shapes into `{ slug, name }`.
 */
export async function getCategories({ signal } = {}) {
  const data = await jsonFetch(`${BASE_URL}/products/categories`, { signal });
  if (!Array.isArray(data)) return [];
  return data.map((entry) => {
    if (typeof entry === "string") {
      return { slug: entry, name: humanizeSlug(entry) };
    }
    const slug = entry?.slug || entry?.name || "";
    const name = entry?.name || humanizeSlug(slug);
    return { slug, name };
  });
}

/** Fetch products filtered by a category slug. */
export async function getProductsByCategory(slug, { limit = 100, signal } = {}) {
  const url = `${BASE_URL}/products/category/${encodeURIComponent(slug)}?limit=${limit}`;
  const data = await jsonFetch(url, { signal });
  return {
    products: (data.products || []).map(mapProduct).filter(Boolean),
    total: Number(data.total) || 0,
  };
}

/**
 * Server-side product search. DummyJSON matches against product title,
 * description, brand, and category — richer than our previous client-side
 * substring filter over just name and category.
 */
export async function searchProducts(query, { limit = 100, signal } = {}) {
  const q = String(query ?? "").trim();
  if (!q) return { products: [], total: 0 };
  const url = `${BASE_URL}/products/search?q=${encodeURIComponent(q)}&limit=${limit}`;
  const data = await jsonFetch(url, { signal });
  return {
    products: (data.products || []).map(mapProduct).filter(Boolean),
    total: Number(data.total) || 0,
  };
}

/** Turn a hyphenated slug ("home-decoration") into a display label. */
function humanizeSlug(slug) {
  return String(slug || "")
    .split("-")
    .filter(Boolean)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(" ");
}
