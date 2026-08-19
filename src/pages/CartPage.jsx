import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../hooks/useCart.js";
import { formatPrice } from "../utils/formatPrice.js";
import QuantityControl from "../components/QuantityControl.jsx";
import PriceBreakdown from "../components/PriceBreakdown.jsx";
import EmptyState from "../components/EmptyState.jsx";

const FREE_DELIVERY_THRESHOLD = 149;

/**
 * CartItemRow — compact horizontal row for a single cart entry.
 *
 * Consumes the product snapshot embedded in each cart item — no catalog
 * lookup, no API call. Renders the thumbnail (with a letter fallback when
 * the image fails), brand/name/unit metadata, unit price with a
 * strikethrough MRP + savings pill, and a right-side stack of quantity
 * control, line total, and a subtle remove action.
 */
function CartItemRow({
  product,
  quantity,
  onIncrement,
  onDecrement,
  onRemove,
}) {
  const [imageFailed, setImageFailed] = useState(false);

  const price = Number(product?.price) || 0;
  const mrp = Number(product?.mrp) || 0;
  const hasDiscount = mrp > price;
  const perItemSavings = hasDiscount ? mrp - price : 0;
  const lineTotal = price * quantity;

  return (
    <div className="flex items-center gap-3 p-3 md:p-4 hover:bg-violet-50/30 transition">
      {/* Thumbnail */}
      <div className="flex h-16 w-16 md:h-20 md:w-20 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden">
        {product?.image && !imageFailed ? (
          <img
            src={product.image}
            alt={product.name}
            onError={() => setImageFailed(true)}
            className="object-contain p-1 h-full w-full"
          />
        ) : (
          <span
            className="text-2xl font-semibold text-gray-400"
            aria-hidden="true"
          >
            {product?.name?.charAt(0) ?? "?"}
          </span>
        )}
      </div>

      {/* Middle column */}
      <div className="flex-1 min-w-0">
        {product?.brand && (
          <p className="text-[10px] font-semibold uppercase tracking-wide text-violet-600">
            {product.brand}
          </p>
        )}
        <p className="text-sm font-medium text-gray-900 line-clamp-2">
          {product?.name}
        </p>
        {product?.unitSize && (
          <p className="mt-0.5 text-xs text-gray-500">{product.unitSize}</p>
        )}
        <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="text-sm font-bold text-gray-900 tabular-nums">
            {formatPrice(price)}
          </span>
          {hasDiscount && (
            <>
              <span className="text-xs text-gray-400 line-through tabular-nums">
                {formatPrice(mrp)}
              </span>
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                Save {formatPrice(perItemSavings)}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Right column */}
      <div className="flex flex-col items-end gap-1.5 shrink-0">
        <QuantityControl
          quantity={quantity}
          onIncrement={onIncrement}
          onDecrement={onDecrement}
          size="sm"
        />
        <span className="text-sm font-bold text-gray-900 tabular-nums">
          {formatPrice(lineTotal)}
        </span>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${product?.name ?? "item"} from cart`}
          className="text-xs text-gray-400 hover:text-rose-500 transition focus:outline-none focus-visible:text-rose-500"
        >
          <span aria-hidden="true">{"\u{1F5D1}\u{FE0F}"}</span>{" "}
          <span className="align-middle">Remove</span>
        </button>
      </div>
    </div>
  );
}

/**
 * CartPage — Zepto-inspired cart screen.
 *
 * Layout:
 *  - Empty state routes back to home.
 *  - Non-empty state renders a two-column grid on desktop (items +
 *    sticky sidebar) and a stacked layout on mobile with a fixed bottom
 *    checkout bar sitting above the bottom tab bar.
 *
 * Cart items already carry a product snapshot ({id, name, price, mrp,
 * image, unitSize, brand}), so this page never touches the products
 * catalog — the snapshot is the source of truth for display.
 */
function CartPage() {
  const {
    items,
    itemCount,
    subtotal,
    mrpTotal,
    savings,
    deliveryFee,
    taxes,
    total,
    increment,
    decrement,
    removeItem,
  } = useCart();

  if (itemCount === 0) {
    return (
      <div className="mx-auto max-w-6xl px-3 md:px-4 py-3 md:py-6">
        <EmptyState
          icon={"\u{1F6D2}"}
          title="Your cart is empty"
          message="Looks like you haven't added anything yet. Let's find something great!"
          actionLabel="Start shopping"
          actionTo="/"
        />
      </div>
    );
  }

  const freeDeliveryGap = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  return (
    <div className="mx-auto max-w-6xl px-3 md:px-4 py-3 md:py-6 pb-24 md:pb-0">
      <h1 className="text-xl md:text-2xl font-bold text-gray-900 mb-3">
        My Cart
        <span className="text-sm font-normal text-gray-500 ml-2">
          ({itemCount} items)
        </span>
      </h1>

      <div className="md:grid md:grid-cols-[1fr_360px] md:gap-6">
        {/* Left / top: items column */}
        <div>
          {savings > 0 && (
            <div className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-4 py-3 flex items-center gap-3 mb-3 shadow-sm">
              <span className="text-2xl" aria-hidden="true">
                {"\u{2728}"}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold">
                  You're saving {formatPrice(savings)} on this order!
                </p>
                <p className="text-xs text-white/80">
                  Great choice {"\u{1F389}"}
                </p>
              </div>
            </div>
          )}

          <div className="rounded-2xl bg-white border border-gray-100 shadow-sm overflow-hidden divide-y divide-gray-100">
            {items.map((item) => (
              <CartItemRow
                key={item.productId}
                product={item.product}
                quantity={item.quantity}
                onIncrement={() => increment(item.productId)}
                onDecrement={() => decrement(item.productId)}
                onRemove={() => removeItem(item.productId)}
              />
            ))}
          </div>
        </div>

        {/* Right / bottom: sticky summary */}
        <aside className="md:sticky md:top-20 md:self-start md:mt-0 mt-4 space-y-3">
          <PriceBreakdown
            subtotal={subtotal}
            mrpTotal={mrpTotal}
            savings={savings}
            deliveryFee={deliveryFee}
            taxes={taxes}
            total={total}
          />

          {freeDeliveryGap > 0 && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium px-3 py-2">
              Add {formatPrice(freeDeliveryGap)} more to get FREE delivery
            </div>
          )}

          <Link
            to="/checkout"
            className="hidden md:block w-full rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-4 py-3.5 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-violet-500/30 hover:from-violet-700 hover:to-fuchsia-600 active:scale-[0.98] transition-all text-center"
          >
            Proceed to Checkout {"\u{2192}"}
          </Link>
        </aside>
      </div>

      {/* Mobile sticky bottom bar — sits above the bottom tab bar */}
      <div className="fixed bottom-16 inset-x-0 z-30 bg-white border-t border-gray-100 px-4 py-3 md:hidden shadow-lg">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">
              Total
            </p>
            <p className="text-base font-bold text-gray-900 tabular-nums">
              {formatPrice(total)}
            </p>
          </div>
          <Link
            to="/checkout"
            className="flex-1 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-4 py-3 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-violet-500/30 hover:from-violet-700 hover:to-fuchsia-600 active:scale-[0.98] transition-all text-center"
          >
            Checkout {"\u{2192}"}
          </Link>
        </div>
      </div>
    </div>
  );
}

export default CartPage;
