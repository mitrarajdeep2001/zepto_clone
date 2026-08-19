/**
 * Category presentation helpers.
 *
 * DummyJSON's category list is dynamic (currently 24+ slugs — beauty,
 * fragrances, groceries, home-decoration, etc.), so we don't hardcode a
 * one-to-one map. Instead we cycle through a small palette of pastel
 * gradient tiles by category index, and provide a lookup table of
 * category-specific emojis where a good match exists (falling back to a
 * generic shopping-bag icon).
 */

const PALETTE = [
  { tile: "from-violet-100 to-fuchsia-200", accent: "text-violet-700", ring: "ring-violet-300" },
  { tile: "from-pink-100 to-rose-200", accent: "text-rose-700", ring: "ring-rose-300" },
  { tile: "from-amber-100 to-orange-200", accent: "text-amber-700", ring: "ring-amber-300" },
  { tile: "from-emerald-100 to-teal-200", accent: "text-emerald-700", ring: "ring-emerald-300" },
  { tile: "from-sky-100 to-blue-200", accent: "text-sky-700", ring: "ring-sky-300" },
  { tile: "from-lime-100 to-green-200", accent: "text-green-700", ring: "ring-green-300" },
  { tile: "from-indigo-100 to-violet-200", accent: "text-indigo-700", ring: "ring-indigo-300" },
  { tile: "from-orange-100 to-red-200", accent: "text-orange-700", ring: "ring-orange-300" },
  { tile: "from-cyan-100 to-teal-200", accent: "text-cyan-700", ring: "ring-cyan-300" },
  { tile: "from-yellow-100 to-amber-200", accent: "text-yellow-700", ring: "ring-yellow-300" },
];

const EMOJI = {
  beauty: "\u{1F484}", // lipstick
  fragrances: "\u{1F338}", // cherry blossom
  furniture: "\u{1F6CB}\u{FE0F}", // couch
  groceries: "\u{1F6D2}", // shopping cart
  "home-decoration": "\u{1F3E1}", // house with garden
  "kitchen-accessories": "\u{1F373}", // cooking
  laptops: "\u{1F4BB}", // laptop
  "mens-shirts": "\u{1F455}", // t-shirt
  "mens-shoes": "\u{1F45F}", // sneaker
  "mens-watches": "\u{231A}", // watch
  "mobile-accessories": "\u{1F50C}", // plug
  motorcycle: "\u{1F3CD}\u{FE0F}", // motorcycle
  "skin-care": "\u{1F9F4}", // lotion bottle
  smartphones: "\u{1F4F1}", // mobile phone
  sports: "\u{26BD}", // soccer ball
  sunglasses: "\u{1F576}\u{FE0F}", // sunglasses
  tablets: "\u{1F4F2}", // mobile with rays
  tops: "\u{1F455}", // t-shirt (fallback)
  vehicle: "\u{1F697}", // automobile
  "womens-bags": "\u{1F45C}", // handbag
  "womens-dresses": "\u{1F457}", // dress
  "womens-jewellery": "\u{1F48D}", // ring
  "womens-shoes": "\u{1F460}", // high-heeled shoe
  "womens-watches": "\u{231A}", // watch
};

/**
 * Deterministic palette pick for a category. Callers pass an index to
 * guarantee a stable color across renders even when categories are sorted
 * alphabetically vs. by API response order.
 */
export function getCategoryPalette(index) {
  const i = ((Number(index) || 0) % PALETTE.length + PALETTE.length) % PALETTE.length;
  return PALETTE[i];
}

/**
 * Emoji for a category slug. Falls back to a generic shopping bag when
 * we don't have a specific icon in the lookup table above.
 */
export function getCategoryEmoji(slug) {
  return EMOJI[slug] || "\u{1F6CD}\u{FE0F}"; // shopping bags
}
