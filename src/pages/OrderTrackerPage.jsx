import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useOrder } from "../hooks/useOrder.js";
import { useCart } from "../hooks/useCart.js";
import AddressCard from "../components/AddressCard.jsx";
import OrderStatusStepper from "../components/OrderStatusStepper.jsx";
import PriceBreakdown from "../components/PriceBreakdown.jsx";
import { formatPrice } from "../utils/formatPrice.js";

/**
 * OrderTrackerPage — post-checkout tracking screen.
 *
 * Behavior:
 *  - If there is no `currentOrder` when the page mounts, redirects to `/`.
 *    This handles direct/refresh navigation to /order-tracking without an
 *    active order (state lives in memory only).
 *  - "Back to Home" clears both the cart and the current order before
 *    navigating home so the user starts a fresh session.
 *
 * Sections (top-to-bottom):
 *   1. Header — "Track Your Order", order id, pulsing LIVE badge.
 *   2. Delivery hero card — big gradient card with ETA & scooter emoji.
 *   3. Order status stepper (inside a white rounded card).
 *   4. Delivery address (read-only AddressCard).
 *   5. Order summary + PriceBreakdown.
 *   6. Back to Home CTA.
 */
function OrderTrackerPage() {
  const { currentOrder, clearOrder } = useOrder();
  const { clearCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentOrder) {
      navigate("/", { replace: true });
    }
  }, [currentOrder, navigate]);

  // Guard render — the effect above will redirect on the next tick.
  if (!currentOrder) return null;

  const {
    id,
    status,
    estimatedDelivery,
    address,
    items,
    subtotal,
    deliveryFee,
    taxes,
    total,
  } = currentOrder;

  const handleBackToHome = () => {
    clearCart();
    clearOrder();
    navigate("/");
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-4 md:py-6 space-y-5">
      {/* 1. Header */}
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl md:text-2xl font-bold text-gray-900">
            Track Your Order
          </h1>
          <p className="mt-1 text-xs text-gray-500">Order ID: {id}</p>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
          <span
            className="inline-block h-2 w-2 rounded-full bg-emerald-500 pulse-dot"
            aria-hidden="true"
          />
          LIVE
        </div>
      </header>

      {/* 2. Delivery hero card */}
      <section
        aria-label="Delivery status"
        className="rounded-3xl bg-gradient-to-br from-violet-600 to-fuchsia-600 p-5 md:p-6 text-white shadow-lg"
      >
        <div className="text-5xl leading-none" aria-hidden="true">
          {"\u{1F6F5}"}
        </div>
        <h2 className="mt-3 text-2xl md:text-3xl font-extrabold">
          Arriving in {estimatedDelivery}
        </h2>
        {address && (
          <p className="mt-2 text-sm text-white/85">
            Your order will be delivered to {address.name}, {address.city}
          </p>
        )}
        <p className="mt-3 text-xs text-white/70">Order ID: {id}</p>
      </section>

      {/* 3. Order status stepper */}
      <section
        aria-label="Order status"
        className="rounded-2xl bg-white border border-gray-100 shadow-sm p-4 md:p-5"
      >
        <OrderStatusStepper status={status} />
      </section>

      {/* 4. Delivery address */}
      {address && (
        <section aria-label="Delivery address">
          <h2 className="text-base font-bold text-gray-900 mb-2">
            Delivery Address
          </h2>
          <AddressCard address={address} selected />
        </section>
      )}

      {/* 5. Order summary */}
      <section aria-label="Order summary">
        <h2 className="text-base font-bold text-gray-900 mb-2">
          Order Summary
        </h2>
        <div className="rounded-2xl bg-white border border-gray-100 shadow-sm overflow-hidden">
          <ul className="divide-y divide-gray-100">
            {items.map((item) => (
              <li
                key={item.productId}
                className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
              >
                <span className="text-gray-800 min-w-0">
                  <span className="font-medium">{item.name}</span>
                  <span className="text-gray-500">
                    {" "}
                    {"\u{00D7}"} {item.quantity}
                  </span>
                </span>
                <span className="font-semibold text-gray-900 tabular-nums shrink-0">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-3">
          <PriceBreakdown
            subtotal={subtotal}
            mrpTotal={0}
            savings={0}
            deliveryFee={deliveryFee}
            taxes={taxes}
            total={total}
          />
        </div>
      </section>

      {/* 6. Back to Home */}
      <button
        type="button"
        onClick={handleBackToHome}
        className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-4 py-3.5 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-violet-500/30 hover:from-violet-700 hover:to-fuchsia-600 active:scale-[0.98] transition-all"
      >
        Back to Home {"\u{1F3E0}"}
      </button>
    </div>
  );
}

export default OrderTrackerPage;
