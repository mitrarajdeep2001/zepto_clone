# Design Document

## Introduction

This document describes the technical architecture and design for the quick commerce frontend application. The app is a single-page React 19 application using Tailwind CSS 4 for styling, React Router for client-side navigation, and static JSON mock data for all product/address/order information. There is no backend — all logic runs in the browser.

## Architecture Overview

The application follows a component-based architecture with centralized state management via React Context. The major architectural layers are:

1. **Routing Layer** — React Router v6 handles all page navigation
2. **State Layer** — React Context + useReducer for cart, address, and order state
3. **Data Layer** — Static JSON modules exporting product catalog, addresses, and banners
4. **UI Layer** — Reusable presentational components composed into page layouts
5. **Layout Layer** — Responsive shell with persistent navigation

```
┌─────────────────────────────────────────────┐
│              App Shell (Layout)              │
│  ┌───────────────────────────────────────┐  │
│  │          Navigation Bar               │  │
│  │  [Home] [Categories] [Search] [Cart]  │  │
│  └───────────────────────────────────────┘  │
│  ┌───────────────────────────────────────┐  │
│  │          React Router Outlet          │  │
│  │  ┌─────────────────────────────────┐  │  │
│  │  │         Page Component          │  │  │
│  │  │   (Home, Category, Product,     │  │  │
│  │  │    Cart, Checkout, Tracker)     │  │  │
│  │  └─────────────────────────────────┘  │  │
│  └───────────────────────────────────────┘  │
└─────────────────────────────────────────────┘
         │              │              │
    ┌────┴────┐   ┌────┴────┐   ┌────┴────┐
    │CartCtx  │   │AddrCtx  │   │OrderCtx │
    └─────────┘   └─────────┘   └─────────┘
         │
    ┌────┴────┐
    │Mock Data│
    │(JSON)   │
    └─────────┘
```

## Components

### Page Components

| Component | Route | Description |
|-----------|-------|-------------|
| `HomePage` | `/` | Landing page with banners, categories, and featured products |
| `CategoryPage` | `/category/:categoryId` | Category browser with sidebar and product grid |
| `ProductDetailPage` | `/product/:productId` | Full product details with cart controls |
| `CartPage` | `/cart` | Cart item list with totals and checkout link |
| `CheckoutPage` | `/checkout` | Order summary, address, payment options |
| `OrderTrackerPage` | `/order-tracking` | Order progress stages display |
| `NotFoundPage` | `*` | 404 page with home link |
| `SearchResultsPage` | `/search` | Search results display |

### Shared UI Components

| Component | Description |
|-----------|-------------|
| `Layout` | App shell with NavBar and Router Outlet |
| `NavBar` | Persistent navigation with links and cart badge |
| `BottomTabBar` | Mobile-only bottom navigation |
| `ProductCard` | Product thumbnail with name, price, and add-to-cart |
| `QuantityControl` | Increment/decrement buttons with quantity display |
| `CategoryCard` | Category thumbnail with name for navigation |
| `BannerCarousel` | Horizontal scrollable promotional banners |
| `SkeletonLoader` | Placeholder loading component |
| `AddressCard` | Delivery address display card |
| `OrderStatusStepper` | Visual progress indicator for order stages |
| `PriceBreakdown` | Subtotal, delivery, taxes, total display |
| `EmptyState` | Generic empty state with message and action link |

### Context Providers

| Provider | State | Actions |
|----------|-------|---------|
| `CartProvider` | `{ items: [{productId, quantity}], deliveryFee }` | `addItem`, `removeItem`, `increment`, `decrement`, `clearCart` |
| `AddressProvider` | `{ addresses: [], selectedId }` | `selectAddress`, `addAddress` |
| `OrderProvider` | `{ currentOrder: {items, address, status, total} }` | `placeOrder`, `clearOrder` |

## Data Models

### Product

```jsx
const product = {
  id: "prod_001",
  name: "Fresh Bananas",
  price: 45,
  image: "/images/bananas.svg",
  category: "fruits-vegetables",
  description: "Fresh yellow bananas, 6 pieces approximately 500g",
  unitSize: "6 pcs (approx 500g)",
  available: true
};
```

### Category

```jsx
const category = {
  id: "fruits-vegetables",
  name: "Fruits & Vegetables",
  icon: "/icons/fruits.svg",
  productCount: 12
};
```

### Cart Item

```jsx
const cartItem = {
  productId: "prod_001",
  quantity: 2
};
```

### Address

```jsx
const address = {
  id: "addr_001",
  name: "Home",
  line: "42 MG Road, Sector 14",
  city: "Gurugram",
  pincode: "122001"
};
```

### Order

```jsx
const order = {
  id: "order_001",
  items: [{ productId: "prod_001", quantity: 2, price: 45 }],
  address: { /* address object */ },
  subtotal: 90,
  deliveryFee: 25,
  taxes: 9,
  total: 124,
  status: "confirmed", // confirmed | packed | out-for-delivery | delivered
  estimatedDelivery: "10 minutes"
};
```

## Interfaces

### Cart Context API

```jsx
const CartContext = createContext();

function useCart() {
  // Returns:
  return {
    items,           // Array of { productId, quantity }
    itemCount,       // Total number of items (sum of quantities)
    subtotal,        // Sum of price * quantity for all items
    deliveryFee,     // Fixed delivery fee
    total,           // subtotal + deliveryFee
    addItem,         // (productId) => void
    removeItem,      // (productId) => void
    increment,       // (productId) => void
    decrement,       // (productId) => void — removes if qty becomes 0
    clearCart,       // () => void
    getItemQuantity, // (productId) => number
    isInCart,        // (productId) => boolean
  };
}
```

### Address Context API

```jsx
const AddressContext = createContext();

function useAddress() {
  return {
    addresses,       // Array of address objects
    selectedAddress, // Currently selected address object or null
    selectAddress,   // (addressId) => void
    addAddress,      // (addressData) => void
  };
}
```

### Order Context API

```jsx
const OrderContext = createContext();

function useOrder() {
  return {
    currentOrder,    // Current order object or null
    placeOrder,      // (cartItems, address, totals) => void
    clearOrder,      // () => void
  };
}
```

### Search Engine

```jsx
function searchProducts(query, products) {
  // Filters products by matching query against product name
  // and category name (case-insensitive substring match)
  // Returns: Array of matching product objects
}
```

### Cart Calculations

```jsx
function calculateSubtotal(cartItems, products) {
  // Returns sum of (price * quantity) for each cart item
}

function calculateTotal(subtotal, deliveryFee, taxRate) {
  // Returns subtotal + deliveryFee + (subtotal * taxRate)
}
```

## Routing Configuration

```jsx
const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "category/:categoryId", element: <CategoryPage /> },
      { path: "product/:productId", element: <ProductDetailPage /> },
      { path: "cart", element: <CartPage /> },
      { path: "checkout", element: <CheckoutPage /> },
      { path: "order-tracking", element: <OrderTrackerPage /> },
      { path: "search", element: <SearchResultsPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
```

## State Management Strategy

Cart state is managed via `useReducer` within a React Context provider. This ensures:
- State persists across route navigations within a session
- All components can access and modify cart state without prop drilling
- State updates are predictable through a reducer pattern

```jsx
const cartReducer = (state, action) => {
  switch (action.type) {
    case "ADD_ITEM":
      // If item exists, increment; otherwise add with qty 1
    case "REMOVE_ITEM":
      // Remove item from cart entirely
    case "INCREMENT":
      // Increase quantity by 1
    case "DECREMENT":
      // Decrease quantity by 1; remove if qty reaches 0
    case "CLEAR":
      // Empty the cart
    default:
      return state;
  }
};
```

## Responsive Design Strategy

The app uses Tailwind CSS 4 responsive utilities with a mobile-first approach:

| Breakpoint | Width | Layout Adjustments |
|------------|-------|-------------------|
| Default (mobile) | 375px+ | Single column, bottom tab bar, 2-col product grid |
| `md:` (tablet) | 768px+ | Two columns where appropriate, 3-col product grid |
| `lg:` (desktop) | 1024px+ | Top nav bar, sidebar layouts, 4-5 col product grid |

Navigation behavior:
- Mobile: Bottom tab bar with icons for Home, Categories, Cart
- Desktop: Top navigation bar with text links and search field

Product grid responsive classes:
```jsx
<div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
  {products.map(p => <ProductCard key={p.id} product={p} />)}
</div>
```

## Error Handling

| Scenario | Handling |
|----------|----------|
| Invalid route | Render `NotFoundPage` with home link |
| Product not found (invalid ID in URL) | Redirect to home or show "product not found" message |
| Empty cart on checkout navigation | Redirect to cart page |
| Empty search results | Display "no results" message with suggestions |
| Empty category | Display "no products" empty state |
| Unavailable product add-to-cart | Button disabled, shows "out of stock" label |

## Performance Considerations

1. **Lazy loading pages** — Use `React.lazy()` and `Suspense` for code-splitting page components
2. **Skeleton loaders** — Show placeholder UI while lazy-loaded components resolve
3. **Memoization** — Use `useMemo` for computed values (subtotal, filtered products) and `React.memo` for ProductCard
4. **Image placeholders** — Use lightweight SVG icons or placeholder.com URLs to avoid broken images
5. **Transition animations** — CSS transitions on route changes via Tailwind's `transition` utilities

## File Structure

```
src/
├── main.jsx                    # App entry point
├── App.jsx                     # Router setup and providers
├── data/
│   ├── products.js             # Static product catalog (50-100 items)
│   ├── categories.js           # Category definitions
│   ├── addresses.js            # Mock delivery addresses
│   └── banners.js              # Promotional banner data
├── context/
│   ├── CartContext.jsx         # Cart state provider
│   ├── AddressContext.jsx      # Address state provider
│   └── OrderContext.jsx        # Order state provider
├── hooks/
│   ├── useCart.js              # Cart context consumer hook
│   ├── useAddress.js           # Address context consumer hook
│   └── useOrder.js            # Order context consumer hook
├── pages/
│   ├── HomePage.jsx
│   ├── CategoryPage.jsx
│   ├── ProductDetailPage.jsx
│   ├── CartPage.jsx
│   ├── CheckoutPage.jsx
│   ├── OrderTrackerPage.jsx
│   ├── SearchResultsPage.jsx
│   └── NotFoundPage.jsx
├── components/
│   ├── Layout.jsx              # App shell with nav and outlet
│   ├── NavBar.jsx              # Top navigation bar
│   ├── BottomTabBar.jsx        # Mobile bottom tabs
│   ├── ProductCard.jsx         # Product thumbnail card
│   ├── QuantityControl.jsx     # +/- quantity buttons
│   ├── CategoryCard.jsx        # Category navigation card
│   ├── BannerCarousel.jsx      # Scrollable banners
│   ├── SkeletonLoader.jsx      # Loading placeholder
│   ├── AddressCard.jsx         # Address display
│   ├── AddressForm.jsx         # New address form
│   ├── OrderStatusStepper.jsx  # Order progress stepper
│   ├── PriceBreakdown.jsx      # Price summary component
│   └── EmptyState.jsx          # Generic empty state
├── utils/
│   ├── search.js               # searchProducts function
│   ├── cartCalculations.js     # subtotal, total calculations
│   └── formatPrice.js          # Price formatting utility
└── assets/
    └── icons/                  # SVG category/product icons
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Valid route renders correct page

*For any* route path defined in the routing configuration, navigating to that path SHALL render the corresponding page component without errors.

**Validates: Requirements 1.4**

### Property 2: Undefined route shows 404

*For any* route path not defined in the routing configuration, navigating to that path SHALL render the NotFoundPage component with a link to the home page.

**Validates: Requirements 1.5**

### Property 3: Navigation bar present on all pages

*For any* valid route in the application, the navigation bar SHALL be rendered with links to Home, Categories, and Cart.

**Validates: Requirements 1.6**

### Property 4: Cart badge reflects item count

*For any* cart state containing N total items (sum of all quantities), the cart badge in the navigation bar SHALL display the value N, updating immediately on any cart modification.

**Validates: Requirements 1.7, 12.4**

### Property 5: Product data completeness

*For any* product in the Product_Catalog, the product SHALL have non-empty values for name, price, image, category, description, unitSize, and available fields.

**Validates: Requirements 2.2**

### Property 6: Category tap navigates correctly

*For any* category displayed on the Home_Page, tapping it SHALL navigate to the route `/category/{categoryId}` matching that category.

**Validates: Requirements 3.4**

### Property 7: Product tap navigates correctly

*For any* ProductCard displayed on the Home_Page, tapping it SHALL navigate to the route `/product/{productId}` matching that product.

**Validates: Requirements 3.5**

### Property 8: Category filter correctness

*For any* category selected in the Category_Browser, the displayed products SHALL be exactly the set of products from the Product_Catalog whose category field matches the selected category, and no others.

**Validates: Requirements 4.2**

### Property 9: Search filter correctness

*For any* non-empty search query string, the search results SHALL contain exactly the products whose name or category name contains the query as a case-insensitive substring, with no false positives or false negatives.

**Validates: Requirements 5.2**

### Property 10: Product availability determines controls

*For any* product, when its `available` field is true the Product_Detail_Page SHALL show an active add-to-cart button, and when `available` is false it SHALL show a disabled button with an "out of stock" label.

**Validates: Requirements 6.2, 6.3**

### Property 11: Cart state determines product page controls

*For any* product that is already in the cart, the Product_Detail_Page SHALL display quantity increment/decrement controls instead of the add-to-cart button; for products not in the cart, it SHALL display the add-to-cart button.

**Validates: Requirements 6.5**

### Property 12: Add-to-cart correctness

*For any* available product and any cart state, invoking add-to-cart SHALL result in the cart containing that product with a quantity exactly one greater than before (or quantity 1 if not previously in cart).

**Validates: Requirements 6.4**

### Property 13: Cart increment correctness

*For any* cart item with quantity Q, invoking increment SHALL result in that item having quantity Q + 1, with all other items unchanged.

**Validates: Requirements 7.2**

### Property 14: Cart decrement correctness

*For any* cart item with quantity Q > 1, invoking decrement SHALL result in that item having quantity Q - 1. For any cart item with quantity 1, invoking decrement SHALL remove that item from the cart entirely.

**Validates: Requirements 7.3, 7.4**

### Property 15: Cart total calculation correctness

*For any* non-empty cart state, the displayed subtotal SHALL equal the sum of (price × quantity) for all cart items, and the total SHALL equal subtotal + deliveryFee + taxes.

**Validates: Requirements 7.5, 9.3**

### Property 16: Cart persistence across navigation

*For any* cart state, navigating to a different route and back to the cart page SHALL preserve all cart items with their exact quantities unchanged.

**Validates: Requirements 7.8**

### Property 17: Address selection exclusivity

*For any* address selected from the address list, that address SHALL become the sole active address and SHALL be displayed on the Checkout_Page, with no other address marked as active.

**Validates: Requirements 8.2, 8.3, 9.2**

### Property 18: Checkout displays all cart items

*For any* non-empty cart state, the Checkout_Page SHALL display every cart item with its correct name, quantity, and price — with no items missing or duplicated.

**Validates: Requirements 9.1**

### Property 19: Product detail page shows all fields

*For any* product in the Product_Catalog, its Product_Detail_Page SHALL display the product name, image, price, unit size, description, and availability status.

**Validates: Requirements 6.1**

### Property 20: Responsive grid column count

*For any* viewport width, the ProductCard grid SHALL display 2 columns for widths below 768px, 3 columns for widths 768px–1023px, and 4–5 columns for widths 1024px and above.

**Validates: Requirements 11.4**
