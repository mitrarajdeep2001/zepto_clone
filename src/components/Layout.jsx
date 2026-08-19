import { Outlet, useLocation } from "react-router-dom";
import NavBar from "./NavBar.jsx";
import BottomTabBar from "./BottomTabBar.jsx";

/**
 * Layout — the app shell.
 *
 * Renders a light violet-tinted background gradient, the sticky top
 * `NavBar`, the routed page content, and a mobile-only fixed
 * `BottomTabBar`.
 *
 * The `<main>` element carries `pb-20` on mobile so page content clears
 * the fixed bottom tab bar (which itself pads for the iOS safe-area);
 * that padding is removed at `lg` and above where the tab bar is hidden.
 *
 * The `<Outlet />` is wrapped in a `page-fade` container keyed on
 * `location.pathname` so React remounts the wrapper on every route
 * change, re-running the CSS fade-in defined in `src/index.css`.
 */
function Layout() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-white to-violet-50/30 text-gray-900">
      <NavBar />
      <main className="pb-20 lg:pb-0">
        <div key={location.pathname} className="page-fade">
          <Outlet />
        </div>
      </main>
      <BottomTabBar />
    </div>
  );
}

export default Layout;
