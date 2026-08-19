import { useCallback, useState } from "react";
import { useParams } from "react-router-dom";
import { getProductById } from "../api/dummyJson.js";
import { useAsync } from "../hooks/useAsync.js";
import { useCart } from "../hooks/useCart.js";
import { formatPrice } from "../utils/formatPrice.js";
import EmptyState from "../components/EmptyState.jsx";
import QuantityControl from "../components/QuantityControl.jsx";
import SkeletonLoader from "../components/SkeletonLoader.jsx";
import StarRating from "../components/StarRating.jsx";

/**
 * ProductDetailPage — full-bleed details for a single product.
 *
 * Data:
 *  - Loads the product by id via useAsync + getProductById, keyed on productId
 *    so navigating between products (via related-item cards, back/forward, etc.)
 *    triggers a fresh fetch and aborts the previous one.
 *
 * Layout:
 *  - Left: image gallery with a large primary image and horizontally scrolling
 *    thumbnail strip. Local `activeImageIndex` selects which image is shown.
 *  - Right: brand, name, rating + stock status, description, price block with
 *    strikethrough MRP and "SAVE X%" pill, unit-size line, delivery card,
 *    tag chips, and the primary action (Sold Out / Add to Cart / QuantityControl).
 *
 * A sticky bottom action bar mirrors the primary action on mobile (`md:hidden`),
 * sitting just above the BottomTabBar so buying stays one tap away while the
 * user scrolls the description.
 */
function ProductDetailPage() {
  const { productId } = useParams();

  const fetchProduct = useCallback(
    ({ signal }) => getProductById(productId, { signal }),
    [productId],
  );

  const { data: product, loading, error } = useAsync(fetchProduct, [
    productId,
  ]);

  const {
    isInCart,
    getItemQuantity,
    addItem,
    increment,
    decrement,
  } = useCart();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);

  // ---------- Loading ----------
  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-4 md:py-8">
        <div className="md:grid md:grid-cols-2 md:gap-8">
          <div>
            <SkeletonLoader variant="card" count={1} />
          </div>
          <div className="mt-4 md:mt-0">
            <SkeletonLoader variant="text" />
            <div className="mt-6">
              <SkeletonLoader variant="text" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---------- Not found / error ----------
  if (error || !product) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6">
        <EmptyState
          icon={"\u{1F50D}"}
          title="Product not found"
          message="This product may have been removed."
          actionLabel="Back to home"
          actionTo="/"
        />
      </div>
    );
  }

  // ---------- Success ----------
  const gallery =
    product.images && product.images.length > 0
      ? product.images
      : product.image
        ? [product.image]
        : [];
  const activeImage =
    gallery[activeImageIndex] || gallery[0] || product.image || "";

  const outOfStock = product.available === false;
  const inCart = isInCart(product.id);
  const quantity = getItemQuantity(product.id);
  const hasDiscount = Number(product.discountPercent) > 0;
  const showMrp = Number(product.mrp) > Number(product.price);
  const tags = Array.isArray(product.tags) ? product.tags.slice(0, 4) : [];

  const handleAdd = () => {
    if (outOfStock) return;
    addItem(product);
  };

  /**
   * Primary action block shared by the in-page action area and the sticky
   * mobile bar. Extracted so both surfaces stay in sync.
   */
  const renderAction = ({ fullWidth }) => {
    if (outOfStock) {
      return (
        <button
          type="button"
          disabled
          aria-label="Sold out"
          className={`${fullWidth ? "w-full" : ""} cursor-not-allowed rounded-xl bg-gray-200 py-3.5 text-sm font-bold uppercase tracking-wide text-gray-500`}
        >
          Sold Out
        </button>
      );
    }
    if (inCart) {
      return (
        <div className={fullWidth ? "flex justify-center" : ""}>
          <QuantityControl
            quantity={quantity}
            onIncrement={() => increment(product.id)}
            onDecrement={() => decrement(product.id)}
            size="md"
          />
        </div>
      );
    }
    return (
      <button
        type="button"
        onClick={handleAdd}
        aria-label={`Add ${product.name} to cart`}
        className={`${fullWidth ? "w-full" : ""} rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 py-3.5 px-6 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-violet-500/30 transition-all hover:from-violet-700 hover:to-fuchsia-600 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/50`}
      >
        <span aria-hidden="true">{"\u{1F6D2}"}</span>{" "}
        <span>Add to Cart</span>
      </button>
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-4 pb-24 md:py-8 md:pb-0">
      <div className="md:grid md:grid-cols-2 md:gap-8">
        {/* ---------- Left column: gallery ---------- */}
        <div>
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100">
            {activeImage && !imageFailed ? (
              <img
                src={activeImage}
                alt={product.name}
                onError={() => setImageFailed(true)}
                className="absolute inset-0 h-full w-full object-contain p-6"
              />
            ) : (
              <div className="absolute inset-0 grid place-items-center">
                <span
                  className="text-6xl font-bold text-gray-400"
                  aria-hidden="true"
                >
                  {product.name?.charAt(0) ?? "?"}
                </span>
              </div>
            )}

            {hasDiscount ? (
              <div className="badge-pop absolute left-3 top-3 rounded-md bg-gradient-to-br from-pink-500 to-rose-500 px-2 py-1.5 text-xs font-extrabold leading-tight text-white shadow-sm">
                <div className="leading-none">{product.discountPercent}%</div>
                <div className="leading-none">OFF</div>
              </div>
            ) : null}
          </div>

          {gallery.length > 1 ? (
            <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
              {gallery.map((src, i) => {
                const isActive = i === activeImageIndex;
                return (
                  <button
                    key={`${src}-${i}`}
                    type="button"
                    onClick={() => {
                      setActiveImageIndex(i);
                      setImageFailed(false);
                    }}
                    aria-label={`Show image ${i + 1}`}
                    aria-pressed={isActive}
                    className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 p-1 transition md:h-20 md:w-20 ${
                      isActive
                        ? "border-violet-500 ring-2 ring-violet-500/30"
                        : "border-gray-200 hover:border-violet-300"
                    }`}
                  >
                    <img
                      src={src}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-contain"
                    />
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        {/* ---------- Right column: details ---------- */}
        <div className="mt-6 flex flex-col md:mt-0">
          {product.brand ? (
            <p className="text-xs font-semibold uppercase tracking-wider text-violet-600">
              {product.brand}
            </p>
          ) : null}

          <h1 className="mt-1 text-2xl font-bold text-gray-900 md:text-3xl">
            {product.name}
          </h1>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StarRating
              rating={product.rating}
              count={product.ratingCount}
              variant="inline"
              size="md"
            />
            <span className="text-sm text-gray-400" aria-hidden="true">
              {"\u00B7"}
            </span>
            <span
              className={`text-sm font-semibold ${
                outOfStock ? "text-red-600" : "text-emerald-600"
              }`}
            >
              {outOfStock ? "Out of stock" : "In stock"}
            </span>
          </div>

          {product.description ? (
            <p className="mt-4 text-sm leading-relaxed text-gray-700">
              {product.description}
            </p>
          ) : null}

          {/* Price block */}
          <div className="mt-6 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-extrabold tabular-nums text-gray-900">
              {formatPrice(product.price)}
            </span>
            {showMrp ? (
              <span className="text-lg tabular-nums text-gray-400 line-through">
                {formatPrice(product.mrp)}
              </span>
            ) : null}
            {hasDiscount ? (
              <span className="rounded-full bg-pink-100 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-pink-700">
                SAVE {product.discountPercent}%
              </span>
            ) : null}
          </div>

          {product.unitSize ? (
            <p className="mt-1 text-sm text-gray-500">{product.unitSize}</p>
          ) : null}

          {/* Delivery card */}
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-violet-100 bg-violet-50 p-3">
            <span className="text-2xl" aria-hidden="true">
              {"\u{1F6F5}"}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-gray-900">
                Delivered in 10 minutes
              </p>
              <p className="text-xs text-gray-600">
                Free delivery over {"\u20B9"}149
              </p>
            </div>
          </div>

          {/* Tag chips */}
          {tags.length > 0 ? (
            <div className="mt-4 inline-flex flex-wrap gap-2">
              {tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-700"
                >
                  {t}
                </span>
              ))}
            </div>
          ) : null}

          {/* Action area (in-page, hidden on mobile since the sticky bar covers it) */}
          <div className="mt-6 hidden md:block">
            {renderAction({ fullWidth: true })}
          </div>
        </div>
      </div>

      {/* Sticky mobile action bar — sits above the BottomTabBar */}
      <div className="fixed inset-x-0 bottom-16 z-30 border-t border-gray-100 bg-white px-4 py-3 shadow-lg md:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-extrabold tabular-nums text-gray-900">
                {formatPrice(product.price)}
              </span>
              {showMrp ? (
                <span className="text-xs tabular-nums text-gray-400 line-through">
                  {formatPrice(product.mrp)}
                </span>
              ) : null}
            </div>
            {hasDiscount ? (
              <span className="text-xs font-bold text-pink-600">
                SAVE {product.discountPercent}%
              </span>
            ) : null}
          </div>
          <div className="shrink-0">{renderAction({ fullWidth: false })}</div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetailPage;
