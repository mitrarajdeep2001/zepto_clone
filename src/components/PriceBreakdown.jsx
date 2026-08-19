import { formatPrice } from "../utils/formatPrice.js";

/**
 * PriceBreakdown — itemised bill panel for cart and checkout screens.
 *
 * Props:
 *  - subtotal: number  — items sub-total (after any discounts).
 *  - deliveryFee: number  — 0 renders as a strike-through + "FREE" pill.
 *  - taxes: number
 *  - total: number
 *  - mrpTotal: number (optional) — pre-discount MRP; row hidden when 0.
 *  - savings: number (optional) — total savings; enables the top savings
 *    pill and the discount row when > 0.
 *
 * All amounts are formatted via formatPrice. Amounts render in a
 * tabular-numeric column for consistent alignment.
 */
export default function PriceBreakdown({
  subtotal = 0,
  deliveryFee = 0,
  taxes = 0,
  total = 0,
  mrpTotal = 0,
  savings = 0,
}) {
  const isFreeDelivery = deliveryFee === 0;

  return (
    <div className="rounded-2xl bg-white border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
        <h3 className="text-sm font-bold text-gray-900">Bill Details</h3>
        {savings > 0 && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
            <span aria-hidden="true">{"\u{26A1}"}</span> Save {formatPrice(savings)}
          </span>
        )}
      </div>

      <div className="px-5 py-3 space-y-2 text-sm">
        {mrpTotal > 0 && (
          <div className="flex items-center justify-between">
            <span className="text-gray-700">MRP Total</span>
            <span className="tabular-nums text-gray-700">
              {formatPrice(mrpTotal)}
            </span>
          </div>
        )}
        {savings > 0 && (
          <div className="flex items-center justify-between">
            <span className="text-emerald-700">Product Discount</span>
            <span className="text-emerald-700 font-medium tabular-nums">
              -{formatPrice(savings)}
            </span>
          </div>
        )}
        <div className="flex items-center justify-between">
          <span className="text-gray-700">Subtotal</span>
          <span className="tabular-nums text-gray-700">
            {formatPrice(subtotal)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-700">Delivery Fee</span>
          {isFreeDelivery ? (
            <span className="inline-flex items-center gap-2">
              <span className="line-through tabular-nums text-gray-400">
                {formatPrice(deliveryFee)}
              </span>
              <span className="inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                FREE
              </span>
            </span>
          ) : (
            <span className="tabular-nums text-gray-700">
              {formatPrice(deliveryFee)}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-700">Taxes</span>
          <span className="tabular-nums text-gray-700">
            {formatPrice(taxes)}
          </span>
        </div>
      </div>

      <div className="border-t border-dashed border-gray-200" />

      <div className="px-5 py-3 flex items-center justify-between text-base font-bold text-gray-900">
        <span>Total</span>
        <span className="tabular-nums">{formatPrice(total)}</span>
      </div>
    </div>
  );
}
