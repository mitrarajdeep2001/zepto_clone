import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../hooks/useCart.js";
import { useAddress } from "../hooks/useAddress.js";
import { useOrder } from "../hooks/useOrder.js";
import { formatPrice } from "../utils/formatPrice.js";
import AddressCard from "../components/AddressCard.jsx";
import AddressForm from "../components/AddressForm.jsx";
import PriceBreakdown from "../components/PriceBreakdown.jsx";

const DELIVERY_INSTRUCTIONS = [
  { id: "leave-at-door", label: "Leave at door" },
  { id: "ring-the-bell", label: "Ring the bell" },
  { id: "avoid-calls", label: "Avoid calls" },
  { id: "handle-with-care", label: "Handle with care" },
];

const TIP_OPTIONS = [0, 10, 20, 30, 50];

const PILL_BASE_CLASS =
  "rounded-full border-2 px-3 py-1.5 text-xs font-medium transition";
const PILL_SELECTED_CLASS =
  "border-violet-500 bg-violet-50 text-violet-700";
const PILL_UNSELECTED_CLASS =
  "border-gray-200 text-gray-600 hover:border-violet-300";

/**
 * TipPill — selectable pill for the delivery-partner tip section. The
 * ₹0 option renders "No tip" so the row scans well.
 */
function TipPill({ value, selected, onSelect }) {
  const label = value === 0 ? "No tip" : formatPrice(value);
  return (
    <button
      type="button"
      onClick={() => onSelect(value)}
      aria-pressed={selected}
      className={`${PILL_BASE_CLASS} ${
        selected ? PILL_SELECTED_CLASS : PILL_UNSELECTED_CLASS
      }`}
    >
      {label}
    </button>
  );
}

/**
 * InstructionPill — toggleable pill for the "Delivery Instructions"
 * section. Multi-select is supported.
 */
function InstructionPill({ label, selected, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={selected}
      className={`${PILL_BASE_CLASS} ${
        selected ? PILL_SELECTED_CLASS : PILL_UNSELECTED_CLASS
      }`}
    >
      {label}
    </button>
  );
}

/**
 * PaymentCard — radio-styled card for selecting a payment method.
 */
function PaymentCard({ selected, onSelect, emoji, label, subtitle }) {
  return (
    <div
      role="radio"
      tabIndex={0}
      aria-checked={selected}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
      className={`flex items-center gap-3 rounded-2xl border-2 bg-white p-4 cursor-pointer transition-all ${
        selected
          ? "border-violet-500 bg-violet-50/60 ring-1 ring-violet-200"
          : "border-gray-100 hover:border-violet-300"
      }`}
    >
      <div
        className={`h-11 w-11 shrink-0 grid place-items-center rounded-xl text-xl ${
          selected
            ? "bg-violet-100 text-violet-700"
            : "bg-gray-50 text-gray-500"
        }`}
        aria-hidden="true"
      >
        {emoji}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-gray-900">{label}</p>
        <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>
      </div>
      <div
        className={`h-5 w-5 rounded-full border-2 grid place-items-center ${
          selected ? "border-violet-500" : "border-gray-300"
        }`}
        aria-hidden="true"
      >
        {selected && <div className="h-2 w-2 rounded-full bg-violet-500" />}
      </div>
    </div>
  );
}

/**
 * OrderSummaryRow — one line inside the "Order Summary" list.
 */
function OrderSummaryRow({ product, quantity }) {
  const [imageFailed, setImageFailed] = useState(false);
  const price = Number(product?.price) || 0;

  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <div className="h-12 w-12 shrink-0 grid place-items-center rounded-lg bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden">
        {product?.image && !imageFailed ? (
          <img
            src={product.image}
            alt={product.name}
            onError={() => setImageFailed(true)}
            className="object-contain p-1 h-full w-full"
          />
        ) : (
          <span className="text-lg font-semibold text-gray-400" aria-hidden>
            {product?.name?.charAt(0) ?? "?"}
          </span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 line-clamp-2">
          {product?.name}
        </p>
        <p className="text-xs text-gray-500 mt-0.5">Qty {quantity}</p>
      </div>
      <span className="text-sm font-semibold text-gray-900 tabular-nums shrink-0">
        {formatPrice(price * quantity)}
      </span>
    </li>
  );
}

/**
 * CheckoutPage — Zepto-inspired checkout screen.
 *
 * Composition:
 *  - Delivery address selection + inline add-new form.
 *  - Order summary populated from the cart's product snapshots.
 *  - Delivery instructions (multi-select pills — visual only).
 *  - Tip your delivery partner (adds to the final order total).
 *  - Payment method selector (Cash on Delivery / Online Payment).
 *  - Sticky sidebar with PriceBreakdown + Place Order button on desktop.
 *  - Fixed bottom bar on mobile with total and Place Order.
 *
 * Redirects to /cart when the cart becomes empty. Place Order snapshots
 * the cart items via item.product (no products.js dependency), creates
 * the order with total including tip, and navigates to /order-tracking.
 */
export default function CheckoutPage() {
  const navigate = useNavigate();
  const {
    items,
    itemCount,
    subtotal,
    mrpTotal,
    savings,
    deliveryFee,
    taxes,
    total,
  } = useCart();
  const { addresses, selectedAddress, selectAddress, addAddress } =
    useAddress();
  const { placeOrder } = useOrder();

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [tip, setTip] = useState(0);
  const [instructions, setInstructions] = useState([]);

  // Redirect to /cart when the cart is empty. Runs on mount and any time
  // itemCount changes to zero during the page's lifetime.
  useEffect(() => {
    if (itemCount === 0) {
      navigate("/cart", { replace: true });
    }
  }, [itemCount, navigate]);

  // Snapshot the cart items in the shape the OrderContext expects. The
  // product info comes from the embedded snapshot on each cart item, so
  // there is no dependency on the legacy products catalog.
  const cartItemsWithPrices = useMemo(
    () =>
      items.map((item) => ({
        productId: item.productId,
        name: item.product?.name ?? "",
        price: Number(item.product?.price) || 0,
        quantity: item.quantity,
      })),
    [items],
  );

  const finalTotal = total + tip;

  const handleAddAddress = (formData) => {
    addAddress(formData);
    setShowAddressForm(false);
  };

  const toggleInstruction = (id) => {
    setInstructions((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  const handlePlaceOrder = () => {
    if (!selectedAddress) return;
    placeOrder({
      items: cartItemsWithPrices,
      address: selectedAddress,
      subtotal,
      deliveryFee,
      taxes,
      total: finalTotal,
    });
    navigate("/order-tracking");
  };

  const placeOrderButtonClasses =
    "w-full rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-4 py-3.5 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-violet-500/30 hover:from-violet-700 hover:to-fuchsia-600 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed";

  return (
    <div className="mx-auto max-w-6xl px-3 md:px-4 py-3 md:py-6 pb-24 md:pb-6">
      <div className="md:grid md:grid-cols-[1fr_360px] md:gap-6">
        {/* Left column */}
        <div className="space-y-6">
          <h1 className="text-xl md:text-2xl font-bold text-gray-900">
            Checkout
          </h1>

          {/* Delivery Address */}
          <section aria-labelledby="checkout-address-heading">
            <div className="flex items-center justify-between mb-3">
              <h2
                id="checkout-address-heading"
                className="text-base font-bold text-gray-900"
              >
                Delivery Address
              </h2>
              <button
                type="button"
                onClick={() => setShowAddressForm((v) => !v)}
                aria-expanded={showAddressForm}
                className="text-sm font-semibold text-violet-600 hover:text-violet-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/50 rounded"
              >
                {showAddressForm ? "Cancel" : "+ Add new"}
              </button>
            </div>

            <div className="space-y-2">
              {addresses.map((address) => (
                <AddressCard
                  key={address.id}
                  address={address}
                  selected={address.id === selectedAddress?.id}
                  onSelect={selectAddress}
                />
              ))}
            </div>

            {showAddressForm && (
              <div className="mt-3">
                <AddressForm onSubmit={handleAddAddress} />
              </div>
            )}
          </section>

          {/* Order Summary */}
          <section aria-labelledby="checkout-summary-heading">
            <h2
              id="checkout-summary-heading"
              className="text-base font-bold text-gray-900 mb-3"
            >
              Order Summary ({itemCount} items)
            </h2>
            <ul className="rounded-2xl bg-white border border-gray-100 shadow-sm divide-y divide-gray-100">
              {items.map((item) => (
                <OrderSummaryRow
                  key={item.productId}
                  product={item.product}
                  quantity={item.quantity}
                />
              ))}
            </ul>
          </section>

          {/* Delivery Instructions */}
          <section aria-labelledby="checkout-instructions-heading">
            <h2
              id="checkout-instructions-heading"
              className="text-base font-bold text-gray-900 mb-3"
            >
              Delivery Instructions
            </h2>
            <div className="flex flex-wrap gap-2">
              {DELIVERY_INSTRUCTIONS.map((option) => (
                <InstructionPill
                  key={option.id}
                  label={option.label}
                  selected={instructions.includes(option.id)}
                  onToggle={() => toggleInstruction(option.id)}
                />
              ))}
            </div>
          </section>

          {/* Tip your delivery partner */}
          <section aria-labelledby="checkout-tip-heading">
            <h2
              id="checkout-tip-heading"
              className="text-base font-bold text-gray-900"
            >
              Tip your delivery partner {"\u{1F49C}"}
            </h2>
            <p className="text-xs text-gray-500 mt-0.5 mb-3">
              Your kindness delivers smiles
            </p>
            <div className="flex flex-wrap gap-2">
              {TIP_OPTIONS.map((value) => (
                <TipPill
                  key={value}
                  value={value}
                  selected={tip === value}
                  onSelect={setTip}
                />
              ))}
            </div>
            {tip > 0 && (
              <p className="text-[11px] text-gray-500 mt-2">Added to total</p>
            )}
          </section>

          {/* Payment Method */}
          <section aria-labelledby="checkout-payment-heading">
            <h2
              id="checkout-payment-heading"
              className="text-base font-bold text-gray-900 mb-3"
            >
              Payment Method
            </h2>
            <div
              role="radiogroup"
              aria-labelledby="checkout-payment-heading"
              className="space-y-2"
            >
              <PaymentCard
                selected={paymentMethod === "cod"}
                onSelect={() => setPaymentMethod("cod")}
                emoji={"\u{1F4B5}"}
                label="Cash on Delivery"
                subtitle="Pay when it arrives"
              />
              <PaymentCard
                selected={paymentMethod === "online"}
                onSelect={() => setPaymentMethod("online")}
                emoji={"\u{1F4B3}"}
                label="Online Payment"
                subtitle="Pay via UPI, card or wallet"
              />
            </div>
          </section>
        </div>

        {/* Right column */}
        <aside className="mt-6 md:mt-0 md:sticky md:top-20 md:self-start space-y-3">
          <PriceBreakdown
            subtotal={subtotal}
            mrpTotal={mrpTotal}
            savings={savings}
            deliveryFee={deliveryFee}
            taxes={taxes}
            total={total}
          />

          {tip > 0 && (
            <div className="rounded-xl bg-violet-50 border border-violet-200 text-violet-800 text-xs font-semibold px-3 py-2 flex items-center justify-between">
              <span>Tip added</span>
              <span className="tabular-nums">{formatPrice(tip)}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handlePlaceOrder}
            disabled={!selectedAddress}
            className={`hidden md:block ${placeOrderButtonClasses}`}
            aria-label="Place order"
          >
            Place Order {"\u{00B7}"} {formatPrice(finalTotal)}
          </button>
        </aside>
      </div>

      {/* Mobile fixed bottom bar */}
      <div className="fixed bottom-16 inset-x-0 md:hidden z-30 bg-white border-t border-gray-100 shadow-lg px-4 py-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">
            Total
          </p>
          <p className="text-base font-bold text-gray-900 tabular-nums">
            {formatPrice(finalTotal)}
          </p>
        </div>
        <button
          type="button"
          onClick={handlePlaceOrder}
          disabled={!selectedAddress}
          className={`flex-1 ${placeOrderButtonClasses}`}
          aria-label="Place order"
        >
          Place Order {"\u{00B7}"} {formatPrice(finalTotal)}
        </button>
      </div>
    </div>
  );
}
