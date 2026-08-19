import { useContext } from 'react';
import { OrderContext } from '../context/OrderContext.jsx';

/**
 * useOrder — consumer hook for OrderContext.
 *
 * Returns:
 *   - currentOrder: the active order object or null
 *   - placeOrder({ items, address, subtotal, deliveryFee, taxes, total }): creates
 *     a new order with an auto-generated id, status "confirmed", and a static
 *     estimatedDelivery of "10 minutes". Returns the created order.
 *   - clearOrder(): resets currentOrder to null.
 *
 * Throws if used outside an <OrderProvider>.
 */
export function useOrder() {
  const context = useContext(OrderContext);
  if (context === null || context === undefined) {
    throw new Error('useOrder must be used within an OrderProvider');
  }
  return context;
}
