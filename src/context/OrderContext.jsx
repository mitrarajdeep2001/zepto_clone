import { createContext, useState, useCallback, useMemo } from 'react';

/**
 * OrderContext holds the current (single) active order for the session.
 *
 * Shape:
 *   {
 *     currentOrder: Order | null,
 *     placeOrder: ({ items, address, subtotal, deliveryFee, taxes, total }) => Order,
 *     clearOrder: () => void,
 *   }
 *
 * An Order object looks like:
 *   {
 *     id: string,                // e.g. "order_1700000000000"
 *     items: [{ productId, name, price, quantity }],
 *     address: AddressObject,
 *     subtotal: number,
 *     deliveryFee: number,
 *     taxes: number,
 *     total: number,
 *     status: "confirmed" | "packed" | "out-for-delivery" | "delivered",
 *     estimatedDelivery: string, // static mock, e.g. "10 minutes"
 *     placedAt: number,          // Date.now() timestamp
 *   }
 */
export const OrderContext = createContext(null);

export function OrderProvider({ children }) {
  const [currentOrder, setCurrentOrder] = useState(null);

  const placeOrder = useCallback(
    ({ items, address, subtotal, deliveryFee, taxes, total }) => {
      const placedAt = Date.now();
      const order = {
        id: `order_${placedAt}`,
        // Capture prices at the moment of order placement so later cart changes
        // don't retroactively alter historical order data.
        items: (items ?? []).map((item) => ({
          productId: item.productId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
        })),
        address,
        subtotal,
        deliveryFee,
        taxes,
        total,
        status: 'confirmed',
        estimatedDelivery: '10 minutes',
        placedAt,
      };
      setCurrentOrder(order);
      return order;
    },
    [],
  );

  const clearOrder = useCallback(() => {
    setCurrentOrder(null);
  }, []);

  const value = useMemo(
    () => ({ currentOrder, placeOrder, clearOrder }),
    [currentOrder, placeOrder, clearOrder],
  );

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}
