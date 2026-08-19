/**
 * Case-insensitive product search over the product name and category fields.
 *
 * Empty or whitespace-only queries return an empty array (nothing to match against).
 * Otherwise returns all products whose `name` or `category` contains the query
 * as a case-insensitive substring.
 *
 * Pure function: no side effects, deterministic on inputs.
 *
 * @param {string} query - The search query entered by the user.
 * @param {Array<{id: string, name: string, category: string}>} products - Product catalog.
 * @returns {Array} Array of matching product objects (same references as input).
 */
export function searchProducts(query, products) {
  if (typeof query !== "string") return [];
  const normalized = query.trim().toLowerCase();
  if (normalized.length === 0) return [];
  if (!Array.isArray(products)) return [];

  return products.filter((product) => {
    if (!product) return false;
    const name = typeof product.name === "string" ? product.name.toLowerCase() : "";
    const category = typeof product.category === "string" ? product.category.toLowerCase() : "";
    return name.includes(normalized) || category.includes(normalized);
  });
}
