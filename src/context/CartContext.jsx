import { createContext, useReducer } from "react";

/**
 * Cart state.
 *
 * Each cart item stores its own product snapshot so the cart can display
 * name/price/image/mrp without needing to re-query the API. This mirrors
 * how production e-commerce carts work: adding to cart captures a moment
 * in time; upstream price changes don't retroactively rewrite what you're
 * about to pay for.
 *
 *   items: [{ productId: string, quantity: number, product: Snapshot }]
 *   deliveryFee: number
 *   taxRate: number   // 0..1
 *
 * Snapshot = { id, name, price, mrp, image, unitSize, brand }
 */
export const initialCartState = {
  items: [],
  deliveryFee: 25,
  taxRate: 0.05,
};

export const CART_ACTIONS = {
  ADD_ITEM: "ADD_ITEM",
  REMOVE_ITEM: "REMOVE_ITEM",
  INCREMENT: "INCREMENT",
  DECREMENT: "DECREMENT",
  CLEAR: "CLEAR",
};

/**
 * Build a compact product snapshot that captures everything the cart, the
 * checkout page, and the order tracker need to render an item without
 * depending on the API or the products catalog.
 */
function makeSnapshot(product) {
  if (!product) return null;
  const id = String(product.id ?? "");
  if (!id) return null;
  return {
    id,
    name: String(product.name || product.title || "Item"),
    price: Number(product.price) || 0,
    mrp: Number(product.mrp) || Number(product.price) || 0,
    image: String(product.image || product.thumbnail || ""),
    unitSize: String(product.unitSize || ""),
    brand: String(product.brand || ""),
  };
}

/**
 * Pure reducer. Every action returns a new state object; existing items
 * are treated as immutable.
 *
 *   ADD_ITEM     payload: { product }        Adds one unit of `product`. If
 *                                            already present, increments.
 *   REMOVE_ITEM  payload: { productId }      Removes the entry entirely.
 *   INCREMENT    payload: { productId }      +1 to quantity.
 *   DECREMENT    payload: { productId }      -1; drops item at 0.
 *   CLEAR                                     Empties `items`.
 */
export function cartReducer(state, action) {
  switch (action.type) {
    case CART_ACTIONS.ADD_ITEM: {
      const snapshot = makeSnapshot(action.payload?.product);
      if (!snapshot) return state;
      const existingIndex = state.items.findIndex(
        (it) => it.productId === snapshot.id,
      );
      if (existingIndex >= 0) {
        return {
          ...state,
          items: state.items.map((it, i) =>
            i === existingIndex ? { ...it, quantity: it.quantity + 1 } : it,
          ),
        };
      }
      return {
        ...state,
        items: [
          ...state.items,
          { productId: snapshot.id, quantity: 1, product: snapshot },
        ],
      };
    }

    case CART_ACTIONS.REMOVE_ITEM: {
      const productId = String(action.payload?.productId ?? "");
      if (!productId) return state;
      return {
        ...state,
        items: state.items.filter((it) => it.productId !== productId),
      };
    }

    case CART_ACTIONS.INCREMENT: {
      const productId = String(action.payload?.productId ?? "");
      if (!productId) return state;
      return {
        ...state,
        items: state.items.map((it) =>
          it.productId === productId
            ? { ...it, quantity: it.quantity + 1 }
            : it,
        ),
      };
    }

    case CART_ACTIONS.DECREMENT: {
      const productId = String(action.payload?.productId ?? "");
      if (!productId) return state;
      const next = [];
      for (const it of state.items) {
        if (it.productId !== productId) {
          next.push(it);
          continue;
        }
        const q = it.quantity - 1;
        if (q > 0) next.push({ ...it, quantity: q });
      }
      return { ...state, items: next };
    }

    case CART_ACTIONS.CLEAR: {
      return { ...state, items: [] };
    }

    default:
      return state;
  }
}

export const CartContext = createContext(null);

/**
 * Provider — wraps children so `useCart` can read/write cart state from
 * anywhere in the tree.
 */
export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialCartState);
  const value = { state, dispatch };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
