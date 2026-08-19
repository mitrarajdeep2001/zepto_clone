import { useEffect, useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import { useCart } from "../hooks/useCart.js";

/**
 * BottomTabBar — Zepto-inspired fixed bottom tab bar for mobile.
 *
 * Visible only below the `lg` breakpoint. Four tabs are rendered using
 * `NavLink` so each tab can style itself based on the current route via
 * the `isActive` render-prop.
 *
 * Each tab is composed of three stacked pieces:
 *  1. A 4px gradient indicator bar at the very top, shown only when active
 *     (kept in the layout as a transparent placeholder otherwise so the
 *     stack height stays constant across states).
 *  2. An emoji icon in a lightly tinted circle when active. The circle is
 *     transparent when inactive and scales up slightly when active via a
 *     `transition-transform` utility.
 *  3. A tiny text label with active/inactive styling.
 *
 * The Cart tab additionally renders a live badge with the current
 * `itemCount`. The badge re-plays the `.badge-pop` animation whenever the
 * count changes, using a `popKey` counter as its React key to force a
 * remount (mirrors the mechanism in NavBar).
 *
 * Safe-area padding for devices with a home-indicator (iOS notch phones)
 * is applied to a wrapper `<div>` via inline style so that the bar visually
 * hugs the physical screen edge without underflowing into the gesture area.
 */
const ICON_HOME = "\u{1F3E0}";
const ICON_SEARCH = "\u{1F50D}";
const ICON_CATEGORIES = "\u{1F6CD}\uFE0F";
const ICON_CART = "\u{1F6D2}";

function BottomTabBar() {
  const { itemCount } = useCart();

  // Re-trigger the badge-pop animation whenever the cart count changes.
  const [popKey, setPopKey] = useState(0);
  const prevItemCount = useRef(itemCount);
  useEffect(() => {
    if (prevItemCount.current !== itemCount) {
      setPopKey((k) => k + 1);
      prevItemCount.current = itemCount;
    }
  }, [itemCount]);

  const cartBadge =
    itemCount > 0 ? (
      <span
        key={popKey}
        className="badge-pop absolute -top-1 -right-2 min-w-[1.125rem] h-4 px-1 rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-500 text-[9px] font-bold text-white grid place-items-center shadow"
        aria-hidden="true"
      >
        {itemCount}
      </span>
    ) : null;

  return (
    <nav
      aria-label="Mobile primary"
      className="fixed bottom-0 inset-x-0 lg:hidden bg-white border-t border-gray-100 z-40"
    >
      <div
        className="flex items-stretch"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <Tab to="/" end label="Home" icon={ICON_HOME} />
        <Tab to="/search" label="Search" icon={ICON_SEARCH} />
        <Tab to="/category/beauty" label="Categories" icon={ICON_CATEGORIES} />
        <Tab to="/cart" label="Cart" icon={ICON_CART} badge={cartBadge} />
      </div>
    </nav>
  );
}

/**
 * Tab — internal helper that renders one bottom-nav destination.
 *
 * Delegates active-state styling to NavLink's render-prop so React Router
 * remains the single source of truth for which route is current.
 */
function Tab({ to, end, label, icon, badge }) {
  return (
    <NavLink
      to={to}
      end={end}
      aria-label={label}
      className="flex flex-1 flex-col items-center pt-0 pb-1"
    >
      {({ isActive }) => (
        <>
          <span
            aria-hidden="true"
            className={`h-1 w-8 rounded-b-full ${
              isActive
                ? "bg-gradient-to-r from-violet-600 to-fuchsia-500"
                : "bg-transparent"
            }`}
          />
          <span
            className={`relative mt-1 grid h-9 w-9 place-items-center rounded-full text-lg transition-transform duration-200 ${
              isActive ? "bg-violet-50 scale-110" : "bg-transparent scale-100"
            }`}
          >
            <span aria-hidden="true">{icon}</span>
            {badge}
          </span>
          <span
            className={`mt-0.5 text-[11px] ${
              isActive
                ? "text-violet-700 font-semibold"
                : "text-gray-500 font-medium"
            }`}
          >
            {label}
          </span>
        </>
      )}
    </NavLink>
  );
}

export default BottomTabBar;
