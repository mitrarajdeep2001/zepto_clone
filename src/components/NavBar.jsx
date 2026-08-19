import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../hooks/useCart.js";
import { useAddress } from "../hooks/useAddress.js";

/**
 * NavBar — Zepto-inspired sticky top navigation bar.
 *
 * Composition (top row, always visible):
 *  - Brand wordmark on the left, rendered with the animated `.gradient-text`
 *    utility for a subtle purple/pink/amber sheen.
 *  - Compact "Delivery in 10 min" badge (md+) with a pulsing emerald dot.
 *  - Multi-line "Deliver to" address block (lg+) sourced from AddressContext
 *    via `useAddress`.
 *  - Middle: pill-shaped search input (md+) that navigates to
 *    `/search?q={query}` on submit.
 *  - Right (lg+): text nav links Home / Categories / Cart. The Cart link
 *    shows a gradient badge circle with the live item count.
 *  - Right (<lg): icon buttons for search (opens a slide-down second row)
 *    and cart, both with `aria-label`.
 *
 * Second row (only visible when the mobile search toggle is on) contains a
 * full-width pill input plus a Cancel button.
 *
 * The cart badge re-plays the `.badge-pop` animation whenever `itemCount`
 * changes by re-mounting the badge span via a monotonically-incrementing
 * `popKey` used as its React key.
 */
const ICON_SEARCH = "\u{1F50D}";
const ICON_CART = "\u{1F6D2}";
const ICON_PIN = "\u{1F4CD}";

function NavBar() {
  const { itemCount } = useCart();
  const { selectedAddress } = useAddress();
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  // Re-trigger the badge-pop animation whenever the cart count changes.
  // The badge span is keyed on `popKey`, so bumping the counter re-mounts
  // it and the CSS animation plays from the start.
  const [popKey, setPopKey] = useState(0);
  const prevItemCount = useRef(itemCount);
  useEffect(() => {
    if (prevItemCount.current !== itemCount) {
      setPopKey((k) => k + 1);
      prevItemCount.current = itemCount;
    }
  }, [itemCount]);

  const submitSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    setMobileSearchOpen(false);
  };

  const cartBadge = () => {
    if (itemCount <= 0) return null;
    return (
      <span
        key={popKey}
        className="badge-pop absolute -top-1 -right-2 min-w-[1.25rem] h-5 px-1 rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-500 text-[10px] font-bold text-white grid place-items-center shadow"
        aria-hidden="true"
      >
        {itemCount}
      </span>
    );
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-100 shadow-sm">
      <div className="mx-auto max-w-7xl px-4">
        {/* Top row */}
        <div className="h-14 md:h-16 flex items-center gap-3">
          {/* Brand + delivery info */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/"
              aria-label="Zepto home"
              className="text-2xl md:text-3xl font-extrabold gradient-text tracking-tight"
            >
              Zepto
            </Link>

            <div className="flex flex-col items-start gap-0.5">
              <div className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700">
                <span
                  className="pulse-dot bg-emerald-500 rounded-full h-1.5 w-1.5"
                  aria-hidden="true"
                />
                Delivery in 10 min
              </div>

              <div className="hidden lg:block text-xs leading-tight text-gray-600">
                {selectedAddress ? (
                  <>
                    <span aria-hidden="true">{ICON_PIN} </span>
                    <span className="font-semibold text-gray-900">
                      {selectedAddress.name}
                    </span>{" "}
                    <span>
                      {selectedAddress.city}
                      {" \u2013 "}
                      {selectedAddress.pincode}
                    </span>
                  </>
                ) : (
                  <>
                    <span aria-hidden="true">{ICON_PIN} </span>
                    <span className="font-semibold text-gray-900">
                      Set your location
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Desktop search */}
          <form
            role="search"
            onSubmit={submitSearch}
            className="hidden md:flex flex-1"
          >
            <label htmlFor="navbar-search" className="sr-only">
              Search for products
            </label>
            <div className="flex w-full items-center gap-2 rounded-full bg-violet-50/70 px-4 py-2 focus-within:bg-white focus-within:ring-2 focus-within:ring-violet-500 transition">
              <span aria-hidden="true" className="text-violet-500">
                {ICON_SEARCH}
              </span>
              <input
                id="navbar-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search for atta, dal, coke and more"
                className="w-full bg-transparent text-sm text-gray-900 placeholder-gray-400 focus:outline-none"
              />
            </div>
          </form>

          {/* Desktop nav links */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-6 ml-auto"
          >
            <Link
              to="/"
              className="text-sm font-medium text-gray-700 hover:text-violet-700 transition-colors"
            >
              Home
            </Link>
            <Link
              to="/category/beauty"
              className="text-sm font-medium text-gray-700 hover:text-violet-700 transition-colors"
            >
              Categories
            </Link>
            <Link
              to="/cart"
              aria-label={`Cart with ${itemCount} items`}
              className="relative flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-violet-700 transition-colors"
            >
              <span>Cart</span>
              {cartBadge()}
            </Link>
          </nav>

          {/* Mobile action icons */}
          <div className="ml-auto flex items-center gap-1 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileSearchOpen((v) => !v)}
              aria-label={mobileSearchOpen ? "Close search" : "Open search"}
              aria-expanded={mobileSearchOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full text-lg text-gray-700 hover:bg-violet-50 transition-colors"
            >
              <span aria-hidden="true">{ICON_SEARCH}</span>
            </button>
            <Link
              to="/cart"
              aria-label={`Cart with ${itemCount} items`}
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-xl text-gray-700 hover:bg-violet-50 transition-colors"
            >
              <span aria-hidden="true">{ICON_CART}</span>
              {cartBadge()}
            </Link>
          </div>
        </div>

        {/* Mobile second-row search, revealed by the mobile search toggle */}
        {mobileSearchOpen && (
          <div className="lg:hidden pb-3">
            <form
              role="search"
              onSubmit={submitSearch}
              className="flex items-center gap-2"
            >
              <label htmlFor="navbar-search-mobile" className="sr-only">
                Search for products
              </label>
              <div className="flex flex-1 items-center gap-2 rounded-full bg-violet-50/70 px-4 py-2 focus-within:bg-white focus-within:ring-2 focus-within:ring-violet-500 transition">
                <span aria-hidden="true" className="text-violet-500">
                  {ICON_SEARCH}
                </span>
                <input
                  id="navbar-search-mobile"
                  type="search"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search for atta, dal, coke and more"
                  className="w-full bg-transparent text-sm text-gray-900 placeholder-gray-400 focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => setMobileSearchOpen(false)}
                className="text-sm font-medium text-violet-700 px-2 py-1"
              >
                Cancel
              </button>
            </form>
          </div>
        )}
      </div>
    </header>
  );
}

export default NavBar;
