import { useContext, useMemo } from "react";
import { CartContext, CART_ACTIONS } from "../context/CartContext.jsx";

/**
 * useCart — consumer hook for the CartContext.
 *
 * Exposes cart state plus derived values (itemCount, subtotal, savings,
 * taxes, total) and a set of action helpers. Because every cart item
 * embeds a product snapshot at add-time, the hook can compute totals
 * without importing a products catalog or re-fetching from the API.
 *
 * Throws a descriptive error when called outside a `CartProvider` to make
 * wiring mistakes easy to diagnose.
 *
 * Returns:
 *   items          Array<{ productId, quantity, product: Snapshot }>
 *   itemCount      number         sum of quantities
 *   subtotal       number         sum of price * quantity
 *   mrpTotal       number         sum of mrp * quantity
 *   savings        number         max(0, mrpTotal - subtotal)
 *   deliveryFee    number
 *   taxes          number         subtotal * taxRate, rounded to 2 decimals
 *   total          number         subtotal + deliveryFee + taxes
 *   addItem        (product) => void         requires a full product object
 *   removeItem     (productId) => void
 *   increment      (productId) => void
 *   decrement      (productId) => void       removes at qty 0
 *   clearCart      () => void
 *   getItemQuantity(productId) => number
 *   isInCart       (productId) => boolean
 */
export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error(
      "useCart must be used within a CartProvider. Wrap your component tree with <CartProvider> before calling useCart().",
    );
  }

  const { state, dispatch } = context;
  const { items, deliveryFee, taxRate } = state;

  const itemCount = useMemo(
    () => items.reduce((sum, it) => sum + it.quantity, 0),
    [items],
  );

  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, it) => sum + (Number(it.product?.price) || 0) * it.quantity,
        0,
      ),
    [items],
  );

  const mrpTotal = useMemo(
    () =>
      items.reduce((sum, it) => {
        const mrp = Number(it.product?.mrp) || Number(it.product?.price) || 0;
        return sum + mrp * it.quantity;
      }, 0),
    [items],
  );

  const savings = useMemo(
    () => Math.max(0, roundToCents(mrpTotal - subtotal)),
    [mrpTotal, subtotal],
  );

  const taxes = useMemo(() => roundToCents(subtotal * taxRate), [
    subtotal,
    taxRate,
  ]);

  const total = useMemo(
    () => roundToCents(subtotal + deliveryFee + subtotal * taxRate),
    [subtotal, deliveryFee, taxRate],
  );

  // Callers pass a full product object; the reducer captures a snapshot.
  const addItem = (product) =>
    dispatch({ type: CART_ACTIONS.ADD_ITEM, payload: { product } });

  const removeItem = (productId) =>
    dispatch({ type: CART_ACTIONS.REMOVE_ITEM, payload: { productId } });

  const increment = (productId) =>
    dispatch({ type: CART_ACTIONS.INCREMENT, payload: { productId } });

  const decrement = (productId) =>
    dispatch({ type: CART_ACTIONS.DECREMENT, payload: { productId } });

  const clearCart = () => dispatch({ type: CART_ACTIONS.CLEAR });

  const getItemQuantity = (productId) => {
    const key = String(productId ?? "");
    return items.find((it) => it.productId === key)?.quantity ?? 0;
  };

  const isInCart = (productId) => {
    const key = String(productId ?? "");
    return items.some((it) => it.productId === key);
  };

  return {
    items,
    itemCount,
    subtotal,
    mrpTotal,
    savings,
    deliveryFee,
    taxes,
    total,
    addItem,
    removeItem,
    increment,
    decrement,
    clearCart,
    getItemQuantity,
    isInCart,
  };
}

function roundToCents(value) {
  return Math.round(value * 100) / 100;
}
