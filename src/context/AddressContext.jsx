import { createContext, useCallback, useMemo, useState } from 'react';
import { addresses as mockAddresses } from '../data/addresses.js';

/**
 * AddressContext holds the list of delivery addresses and the currently
 * selected address id for the session.
 *
 * Shape:
 *   {
 *     addresses: Address[],
 *     selectedAddress: Address | null,
 *     selectAddress: (addressId: string) => void,
 *     addAddress: (addressData: Omit<Address, 'id'>, options?: { select?: boolean }) => Address,
 *   }
 *
 * An Address object looks like:
 *   {
 *     id: string,      // e.g. "addr_001"
 *     name: string,    // label such as "Home" or "Work"
 *     line: string,    // street / building line
 *     city: string,
 *     pincode: string,
 *   }
 *
 * The initial address list is seeded from the mock data in
 * `src/data/addresses.js`, and the first address is selected by default.
 */
export const AddressContext = createContext(null);

/**
 * Generates the next address id in the `addr_XXX` pattern, based on the
 * highest numeric suffix currently in use. Falls back to `addr_001` when
 * the list is empty.
 */
function generateNextAddressId(existing) {
  let maxNum = 0;
  for (const addr of existing) {
    const match = /^addr_(\d+)$/.exec(addr.id ?? '');
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  const next = maxNum + 1;
  return `addr_${String(next).padStart(3, '0')}`;
}

export function AddressProvider({ children }) {
  const [addresses, setAddresses] = useState(() => mockAddresses.slice());
  const [selectedId, setSelectedId] = useState(() =>
    mockAddresses.length > 0 ? mockAddresses[0].id : null,
  );

  const selectAddress = useCallback((addressId) => {
    setSelectedId(addressId);
  }, []);

  const addAddress = useCallback((addressData, options) => {
    const shouldSelect = options?.select ?? true;
    let created;
    setAddresses((prev) => {
      const id = generateNextAddressId(prev);
      created = {
        id,
        name: addressData?.name ?? '',
        line: addressData?.line ?? '',
        city: addressData?.city ?? '',
        pincode: addressData?.pincode ?? '',
      };
      return [...prev, created];
    });
    if (shouldSelect && created) {
      setSelectedId(created.id);
    }
    return created;
  }, []);

  const selectedAddress = useMemo(
    () => addresses.find((a) => a.id === selectedId) ?? null,
    [addresses, selectedId],
  );

  const value = useMemo(
    () => ({ addresses, selectedAddress, selectAddress, addAddress }),
    [addresses, selectedAddress, selectAddress, addAddress],
  );

  return <AddressContext.Provider value={value}>{children}</AddressContext.Provider>;
}
