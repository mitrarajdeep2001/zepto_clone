/**
 * Format a numeric value as an INR price string.
 *
 * Rules:
 *  - null / undefined / non-numeric values return "₹0".
 *  - Integer values render without decimal places, e.g. formatPrice(45) -> "₹45".
 *  - Non-integer values render with exactly two decimal places,
 *    e.g. formatPrice(45.5) -> "₹45.50".
 *
 * Pure function: no side effects, deterministic on input.
 *
 * @param {number|null|undefined} value
 * @returns {string}
 */
export function formatPrice(value) {
  if (value === null || value === undefined) return "₹0";
  const num = Number(value);
  if (!Number.isFinite(num)) return "₹0";

  if (Number.isInteger(num)) {
    return `₹${num}`;
  }
  return `₹${num.toFixed(2)}`;
}
