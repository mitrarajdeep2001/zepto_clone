# Implementation Plan: Quick Commerce App (Blinkit Clone)

## Overview

Build a complete quick commerce frontend application using React 19, Tailwind CSS 4, React Router v6, and static mock data. The implementation follows a bottom-up approach: scaffold the project, create mock data, build context providers, implement shared components, then compose page-level components, and finally wire everything together with routing and responsive layout.

## Tasks

- [x] 1. Project scaffolding and configuration
  - [x] 1.1 Initialize Vite project with React 19 and configure Tailwind CSS 4
    - Run `npm create vite@latest . -- --template react` to scaffold
    - Install dependencies: `react-router-dom`, `tailwindcss @tailwindcss/vite`
    - Configure `vite.config.js` with Tailwind CSS plugin
    - Set up `src/index.css` with Tailwind directives
    - Create base `src/main.jsx` entry point
    - _Requirements: 1.1, 1.2, 1.3_

  - [x] 1.2 Create directory structure and placeholder files
    - Create folders: `src/data/`, `src/context/`, `src/hooks/`, `src/pages/`, `src/components/`, `src/utils/`, `src/assets/icons/`
    - Create placeholder index files where needed
    - _Requirements: 1.1_

- [x] 2. Static mock data layer
  - [x] 2.1 Create product catalog data
    - Create `src/data/products.js` with 50-100 products across 8+ categories
    - Each product must have: id, name, price, image, category, description, unitSize, available
    - Categories: fruits-vegetables, dairy, snacks, beverages, personal-care, household, bakery, meat-seafood
    - Use placeholder image URLs (e.g. `/icons/{category}.svg` or picsum/placeholder URLs)
    - _Requirements: 2.1, 2.2, 2.3, 2.4_

  - [x] 2.2 Create category, address, and banner data
    - Create `src/data/categories.js` with at least 8 category objects (id, name, icon, productCount)
    - Create `src/data/addresses.js` with 3-4 mock delivery addresses
    - Create `src/data/banners.js` with 3-4 promotional banner objects
    - _Requirements: 2.3, 8.1_

- [x] 3. Utility functions
  - [x] 3.1 Implement utility modules
    - Create `src/utils/search.js` with `searchProducts(query, products)` — case-insensitive substring match on name and category
    - Create `src/utils/cartCalculations.js` with `calculateSubtotal` and `calculateTotal` functions
    - Create `src/utils/formatPrice.js` with currency formatting helper
    - _Requirements: 5.2, 5.5, 7.5, 9.3_

  - [ ]* 3.2 Write property tests for search and cart calculations
    - **Property 9: Search filter correctness** — verify results contain exactly products matching query
    - **Property 15: Cart total calculation correctness** — verify subtotal = sum(price × qty), total = subtotal + fee + tax
    - **Validates: Requirements 5.2, 7.5, 9.3**

- [x] 4. Context providers and hooks
  - [x] 4.1 Implement CartContext with useReducer
    - Create `src/context/CartContext.jsx` with CartProvider component
    - Implement cart reducer with ADD_ITEM, REMOVE_ITEM, INCREMENT, DECREMENT, CLEAR actions
    - Create `src/hooks/useCart.js` exposing: items, itemCount, subtotal, deliveryFee, total, addItem, removeItem, increment, decrement, clearCart, getItemQuantity, isInCart
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.8, 12.4_

  - [ ]* 4.2 Write property tests for cart reducer
    - **Property 12: Add-to-cart correctness** — adding increases quantity by 1 or creates with qty 1
    - **Property 13: Cart increment correctness** — increment increases quantity by 1, others unchanged
    - **Property 14: Cart decrement correctness** — decrement reduces by 1 or removes at qty 1
    - **Validates: Requirements 7.2, 7.3, 7.4, 6.4**

  - [x] 4.3 Implement AddressContext
    - Create `src/context/AddressContext.jsx` with AddressProvider
    - Create `src/hooks/useAddress.js` exposing: addresses, selectedAddress, selectAddress, addAddress
    - _Requirements: 8.1, 8.2, 8.3, 8.4_

  - [x] 4.4 Implement OrderContext
    - Create `src/context/OrderContext.jsx` with OrderProvider
    - Create `src/hooks/useOrder.js` exposing: currentOrder, placeOrder, clearOrder
    - _Requirements: 9.5, 10.1_

- [x] 5. Checkpoint - Core foundation verification
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Shared UI components
  - [x] 6.1 Implement ProductCard and QuantityControl components
    - Create `src/components/ProductCard.jsx` — displays image, name, price, add-to-cart button; links to product detail
    - Create `src/components/QuantityControl.jsx` — increment/decrement buttons with quantity display
    - ProductCard should show QuantityControl when item is already in cart
    - _Requirements: 6.4, 6.5, 7.2, 7.3_

  - [x] 6.2 Implement CategoryCard and BannerCarousel components
    - Create `src/components/CategoryCard.jsx` — category thumbnail with name, navigates to category page on tap
    - Create `src/components/BannerCarousel.jsx` — horizontal scrollable promotional banners
    - _Requirements: 3.1, 3.2, 3.4_

  - [x] 6.3 Implement utility UI components
    - Create `src/components/SkeletonLoader.jsx` — placeholder loading component
    - Create `src/components/EmptyState.jsx` — generic empty state with message and action link
    - Create `src/components/PriceBreakdown.jsx` — subtotal, delivery fee, taxes, total display
    - Create `src/components/AddressCard.jsx` — address display card
    - Create `src/components/AddressForm.jsx` — new address form (name, line, city, pincode)
    - Create `src/components/OrderStatusStepper.jsx` — visual progress indicator for order stages
    - _Requirements: 8.1, 8.4, 9.3, 10.1, 10.2, 12.2_

- [x] 7. Page components — browsing
  - [x] 7.1 Implement HomePage
    - Create `src/pages/HomePage.jsx`
    - Display BannerCarousel at top
    - Display horizontal scrollable category list using CategoryCard
    - Display featured/popular products section using ProductCard grid
    - Category tap navigates to `/category/:categoryId`
    - Product tap navigates to `/product/:productId`
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

  - [x] 7.2 Implement CategoryPage
    - Create `src/pages/CategoryPage.jsx`
    - Display category sidebar/grid with all categories
    - Display product grid filtered by selected category
    - Highlight currently selected category
    - Show empty state when category has no available products
    - _Requirements: 4.1, 4.2, 4.3, 4.4_

  - [x] 7.3 Implement ProductDetailPage
    - Create `src/pages/ProductDetailPage.jsx`
    - Display product name, image, price, unitSize, description, availability
    - Show add-to-cart button when product is available and not in cart
    - Show QuantityControl when product is already in cart
    - Disable add-to-cart and show "Out of Stock" when product is unavailable
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

  - [x] 7.4 Implement SearchResultsPage
    - Create `src/pages/SearchResultsPage.jsx`
    - Read search query from URL search params
    - Filter products using `searchProducts` utility
    - Display results as ProductCard grid
    - Show "no results" empty state when query has no matches
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [x] 8. Page components — cart and checkout flow
  - [x] 8.1 Implement CartPage
    - Create `src/pages/CartPage.jsx`
    - Display list of cart items with name, price, quantity, line total
    - Include QuantityControl for each item
    - Show subtotal, delivery fee, and total via PriceBreakdown
    - Show empty cart state with link to home when cart is empty
    - Show proceed-to-checkout button navigating to `/checkout`
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7_

  - [x] 8.2 Implement CheckoutPage
    - Create `src/pages/CheckoutPage.jsx`
    - Display order summary with all cart items (name, quantity, price)
    - Display selected delivery address using AddressCard
    - Include AddressSelector component for changing address
    - Display PriceBreakdown (subtotal, delivery, taxes, total)
    - Display mocked payment options (Cash on Delivery, Online Payment)
    - Place-order button simulates placement and navigates to `/order-tracking`
    - Redirect to `/cart` if cart is empty
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6_

  - [x] 8.3 Implement OrderTrackerPage
    - Create `src/pages/OrderTrackerPage.jsx`
    - Display OrderStatusStepper with stages: confirmed, packed, out-for-delivery, delivered
    - Show estimated delivery time
    - Display delivery address and order summary
    - Back-to-home button clears cart and navigates to home
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_

  - [x] 8.4 Implement NotFoundPage
    - Create `src/pages/NotFoundPage.jsx`
    - Display 404 message with a link back to home
    - _Requirements: 1.5_

- [x] 9. Layout, navigation, and routing
  - [x] 9.1 Implement Layout with NavBar and BottomTabBar
    - Create `src/components/Layout.jsx` — app shell with navigation and React Router Outlet
    - Create `src/components/NavBar.jsx` — top navigation with links to Home, Categories, Cart; includes search input; shows cart badge with item count
    - Create `src/components/BottomTabBar.jsx` — mobile bottom tab navigation with icons for Home, Categories, Cart
    - NavBar visible on desktop (lg:), BottomTabBar visible on mobile (below lg:)
    - _Requirements: 1.6, 1.7, 5.1, 11.5_

  - [x] 9.2 Configure React Router and wire App component
    - Create `src/App.jsx` with BrowserRouter configuration
    - Define all routes: `/`, `/category/:categoryId`, `/product/:productId`, `/cart`, `/checkout`, `/order-tracking`, `/search`, `*`
    - Wrap routes with CartProvider, AddressProvider, OrderProvider
    - Use React.lazy and Suspense for code-splitting page components
    - _Requirements: 1.4, 1.5, 12.3_

- [x] 10. Responsive design and polish
  - [x] 10.1 Apply responsive layout and transitions
    - Ensure ProductCard grid uses `grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5`
    - Verify bottom tab bar shows on mobile, top nav on desktop
    - Apply smooth CSS transitions on route changes
    - Add skeleton loaders to lazy-loaded pages via Suspense fallback
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 12.2, 12.3_

  - [ ]* 10.2 Write unit tests for responsive and UX requirements
    - Test cart badge updates immediately on item add/remove
    - Test empty states render correctly
    - Test navigation redirects (empty cart → checkout redirect)
    - **Property 4: Cart badge reflects item count**
    - **Validates: Requirements 1.7, 7.6, 9.6, 12.4**

- [x] 11. Final checkpoint - Full integration verification
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document
- All mock data is static JSON — no backend or API calls needed
- Use placeholder SVG icons or placeholder.com URLs for images
- The app uses React Context + useReducer (no external state library)

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2"] },
    { "id": 2, "tasks": ["2.1", "2.2"] },
    { "id": 3, "tasks": ["3.1", "4.1", "4.3", "4.4"] },
    { "id": 4, "tasks": ["3.2", "4.2"] },
    { "id": 5, "tasks": ["6.1", "6.2", "6.3"] },
    { "id": 6, "tasks": ["7.1", "7.2", "7.3", "7.4"] },
    { "id": 7, "tasks": ["8.1", "8.2", "8.3", "8.4"] },
    { "id": 8, "tasks": ["9.1", "9.2"] },
    { "id": 9, "tasks": ["10.1", "10.2"] }
  ]
}
```
