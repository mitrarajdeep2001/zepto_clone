/**
 * Static promotional banners displayed on the HomePage carousel.
 *
 * Each banner defines a Tailwind gradient class, an emoji or icon accent,
 * a CTA label, and a destination route. Gradients are chosen to work with
 * the app's overall violet/pink accent palette while giving each card a
 * distinct personality.
 */
export const banners = [
  {
    id: "banner_001",
    title: "Delivery in 10 minutes",
    subtitle: "Groceries, essentials & more at your doorstep",
    emoji: "\u{1F6F5}", // motor scooter
    cta: "Shop now",
    gradient: "from-violet-600 via-purple-600 to-fuchsia-500",
    textOn: "light",
    link: "/",
  },
  {
    id: "banner_002",
    title: "Up to 40% off Beauty",
    subtitle: "Fragrances, skincare & makeup",
    emoji: "\u{1F484}", // lipstick
    cta: "Explore",
    gradient: "from-pink-500 via-rose-500 to-red-500",
    textOn: "light",
    link: "/category/beauty",
  },
  {
    id: "banner_003",
    title: "Kitchen essentials",
    subtitle: "Cookware & gadgets — delivered fast",
    emoji: "\u{1F373}", // cooking
    cta: "Browse",
    gradient: "from-amber-400 via-orange-500 to-red-500",
    textOn: "light",
    link: "/category/kitchen-accessories",
  },
  {
    id: "banner_004",
    title: "Welcome offer",
    subtitle: "Get \u20B9100 off your first order — code ZQC100",
    emoji: "\u{1F381}", // wrapped gift
    cta: "Claim now",
    gradient: "from-sky-500 via-indigo-500 to-purple-600",
    textOn: "light",
    link: "/",
  },
];
