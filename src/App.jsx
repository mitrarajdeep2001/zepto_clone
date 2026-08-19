import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { CartProvider } from "./context/CartContext.jsx";
import { AddressProvider } from "./context/AddressContext.jsx";
import { OrderProvider } from "./context/OrderContext.jsx";

import Layout from "./components/Layout.jsx";
import SkeletonLoader from "./components/SkeletonLoader.jsx";

/*
 * Page components are code-split via React.lazy so each route ships as its
 * own chunk and the initial bundle stays lean.
 */
const HomePage = lazy(() => import("./pages/HomePage.jsx"));
const CategoryPage = lazy(() => import("./pages/CategoryPage.jsx"));
const ProductDetailPage = lazy(() => import("./pages/ProductDetailPage.jsx"));
const CartPage = lazy(() => import("./pages/CartPage.jsx"));
const CheckoutPage = lazy(() => import("./pages/CheckoutPage.jsx"));
const OrderTrackerPage = lazy(() => import("./pages/OrderTrackerPage.jsx"));
const SearchResultsPage = lazy(() => import("./pages/SearchResultsPage.jsx"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage.jsx"));

/**
 * Wraps a lazy-loaded page in a Suspense boundary with a skeleton fallback so
 * users see meaningful loading affordance while the route chunk downloads.
 */
function withSuspense(element) {
  return (
    <Suspense fallback={<SkeletonLoader variant="card" count={8} />}>
      {element}
    </Suspense>
  );
}

/**
 * App — top-level component wiring routing and global providers.
 *
 * Provider order (outermost to innermost): CartProvider > AddressProvider >
 * OrderProvider. Layout is the parent route element that renders NavBar,
 * BottomTabBar, and an <Outlet /> for the active child route.
 */
function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <AddressProvider>
          <OrderProvider>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={withSuspense(<HomePage />)} />
                <Route
                  path="/category/:categoryId"
                  element={withSuspense(<CategoryPage />)}
                />
                <Route
                  path="/product/:productId"
                  element={withSuspense(<ProductDetailPage />)}
                />
                <Route path="/cart" element={withSuspense(<CartPage />)} />
                <Route
                  path="/checkout"
                  element={withSuspense(<CheckoutPage />)}
                />
                <Route
                  path="/order-tracking"
                  element={withSuspense(<OrderTrackerPage />)}
                />
                <Route
                  path="/search"
                  element={withSuspense(<SearchResultsPage />)}
                />
                <Route path="*" element={withSuspense(<NotFoundPage />)} />
              </Route>
            </Routes>
          </OrderProvider>
        </AddressProvider>
      </CartProvider>
    </BrowserRouter>
  );
}

export default App;
