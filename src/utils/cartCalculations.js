/**
 * Cart calculation utilities.
 *
 * NOTE: `useCart` computes subtotal/taxes/total inline from each item's
 * embedded product snapshot. These functions are kept for tests and any
 * ad-hoc consumers that need the same math against arbitrary item lists.
 *
 * Item shape expected here:
 *   { quantity: number, product: { price: number, mrp?: number } }
 *
 * All monetary results are rounded to two decimal places.
 */

function roundToCents(value) {
  return Math.round(value * 100) / 100;
}

/** Sum of price * quantity across items whose product carries a price. */
export function calculateSubtotal(items) {
  if (!Array.isArray(items)) return 0;
  let total = 0;
  for (const item of items) {
    if (!item?.product) continue;
    const price = Number(item.product.price) || 0;
    const qty = Number(item.quantity) || 0;
    total += price * qty;
  }
  return total;
}

/** Sum of mrp * quantity (falls back to price when mrp is absent). */
export function calculateMrpTotal(items) {
  if (!Array.isArray(items)) return 0;
  let total = 0;
  for (const item of items) {
    if (!item?.product) continue;
    const mrp = Number(item.product.mrp) || Number(item.product.price) || 0;
    const qty = Number(item.quantity) || 0;
    total += mrp * qty;
  }
  return total;
}

/** subtotal * taxRate. */
export function calculateTaxes(subtotal, taxRate) {
  const s = Number(subtotal) || 0;
  const r = Number(taxRate) || 0;
  return roundToCents(s * r);
}

/** subtotal + deliveryFee + subtotal * taxRate. */
export function calculateTotal(subtotal, deliveryFee, taxRate) {
  const s = Number(subtotal) || 0;
  const fee = Number(deliveryFee) || 0;
  const r = Number(taxRate) || 0;
  return roundToCents(s + fee + s * r);
}
