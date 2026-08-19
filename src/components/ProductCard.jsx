import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../hooks/useCart.js";
import { formatPrice } from "../utils/formatPrice.js";
import QuantityControl from "./QuantityControl.jsx";
import StarRating from "./StarRating.jsx";

/**
 * ProductCard — the product tile used across category grids, search
 * results, and the home feed. Renders the image, discount badge, rating
 * badge, brand line, name, unit size, price with strikethrough MRP, and
 * either an ADD button or a QuantityControl depending on cart state.
 *
 * The whole card is wrapped in a react-router `Link`. Interactive
 * controls (ADD button, quantity buttons) call `preventDefault` and
 * `stopPropagation` so that tapping them modifies the cart without
 * triggering navigation.
 */
function ProductCard({ product }) {
  const { isInCart, getItemQuantity, addItem, increment, decrement } =
    useCart();
  const [imageFailed, setImageFailed] = useState(false);
  const [pressed, setPressed] = useState(false);
  const pressTimer = useRef(null);

  // Clean up any pending press-animation timer so we don't call
  // setState on an unmounted component if the card is removed mid-press.
  useEffect(() => {
    return () => {
      if (pressTimer.current) {
        clearTimeout(pressTimer.current);
      }
    };
  }, []);

  const inCart = isInCart(product.id);
  const quantity = getItemQuantity(product.id);
  const outOfStock = product.available === false;
  const hasDiscount = Number(product.discountPercent) > 0;
  const showMrp = Number(product.mrp) > Number(product.price);

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    addItem(product);
    setPressed(true);
    if (pressTimer.current) clearTimeout(pressTimer.current);
    pressTimer.current = setTimeout(() => setPressed(false), 220);
  };

  return (
    <Link
      to={`/product/${product.id}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white transition-all duration-200 hover:border-violet-200 hover:shadow-lg hover:-translate-y-0.5"
      aria-label={product.name}
    >
      <div className="relative aspect-square bg-gradient-to-br from-gray-50 to-gray-100">
        {product.image && !imageFailed ? (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="absolute inset-0 h-full w-full object-contain p-3"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center">
            <span
              className="text-3xl font-bold text-gray-400"
              aria-hidden="true"
            >
              {product.name?.charAt(0) ?? "?"}
            </span>
          </div>
        )}

        {hasDiscount && (
          <div className="badge-pop absolute left-2 top-2 rounded-md bg-gradient-to-br from-pink-500 to-rose-500 px-1.5 py-1 text-[10px] font-extrabold leading-tight text-white shadow-sm">
            <div className="leading-none">{product.discountPercent}%</div>
            <div className="leading-none">OFF</div>
          </div>
        )}

        {Number(product.rating) > 0 && (
          <div className="absolute right-2 top-2">
            <StarRating
              rating={product.rating}
              count={product.ratingCount}
              variant="pill"
            />
          </div>
        )}

        {outOfStock && (
          <div className="absolute inset-0 grid place-items-center bg-white/70 backdrop-blur-sm">
            <span className="rounded-full bg-gray-900/90 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-3">
        {product.brand && (
          <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-violet-600">
            {product.brand}
          </p>
        )}

        <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-medium leading-snug text-gray-900">
          {product.name}
        </h3>

        {product.unitSize && (
          <p className="text-xs text-gray-500">{product.unitSize}</p>
        )}

        <div className="mt-auto flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm font-bold tabular-nums text-gray-900">
              {formatPrice(product.price)}
            </span>
            {showMrp && (
              <span className="text-xs tabular-nums text-gray-400 line-through">
                {formatPrice(product.mrp)}
              </span>
            )}
          </div>

          {outOfStock ? (
            <button
              type="button"
              disabled
              aria-label="Sold out"
              className="cursor-not-allowed rounded-lg border-2 border-gray-200 bg-gray-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-gray-400"
            >
              Sold Out
            </button>
          ) : inCart ? (
            <QuantityControl
              quantity={quantity}
              onIncrement={() => increment(product.id)}
              onDecrement={() => decrement(product.id)}
              size="sm"
            />
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              aria-label={`Add ${product.name} to cart`}
              className={`rounded-lg border-2 border-violet-500 bg-white px-3 py-1 text-xs font-bold uppercase tracking-wide text-violet-700 shadow-sm transition-all hover:bg-violet-50 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/50 ${pressed ? "button-press" : ""}`}
            >
              ADD
            </button>
          )}
        </div>
      </div>
    </Link>
  );
}

export default ProductCard;
