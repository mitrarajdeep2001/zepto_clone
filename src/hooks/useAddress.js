import { useContext } from 'react';
import { AddressContext } from '../context/AddressContext.jsx';

/**
 * useAddress — consumer hook for AddressContext.
 *
 * Returns:
 *   - addresses: array of address objects available for selection
 *   - selectedAddress: the currently selected address object, or null when
 *     the list is empty
 *   - selectAddress(addressId): marks the address with the given id as the
 *     active delivery address
 *   - addAddress(addressData, options?): appends a new address with an
 *     auto-generated id (e.g. "addr_005"). By default the newly added
 *     address becomes the selected one; pass `{ select: false }` to skip
 *     that. Returns the created address object.
 *
 * Throws if used outside an <AddressProvider>.
 */
export function useAddress() {
  const context = useContext(AddressContext);
  if (context === null || context === undefined) {
    throw new Error('useAddress must be used within an AddressProvider');
  }
  return context;
}
