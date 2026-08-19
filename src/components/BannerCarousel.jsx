import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

/**
 * BannerCarousel — auto-scrolling promotional carousel.
 *
 * Behavior:
 *  - Advances to the next banner every 4500 ms.
 *  - Pauses on mouse hover; resumes when the pointer leaves.
 *  - Indicators below the banner row reflect the active slide and can
 *    be clicked to jump directly.
 *  - The scroll container uses `snap-x snap-mandatory` so manual swipe
 *    still snaps cleanly even though auto-scroll drives `activeIndex`.
 *
 * Props:
 *  - banners: Array<{ id, title, subtitle, emoji, cta, gradient, textOn, link }>
 */
function BannerCarousel({ banners }) {
  const items = Array.isArray(banners) ? banners : [];
  const count = items.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef(null);
  const slideRefs = useRef([]);
  const intervalRef = useRef(null);

  // Prune stale slide refs when the banner list shrinks. Runs after render
  // so we're never mutating ref state during the render pass.
  useEffect(() => {
    if (slideRefs.current.length > count) {
      slideRefs.current.length = count;
    }
  }, [count]);

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    if (count < 2) return;
    clearTimer();
    intervalRef.current = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 4500);
  }, [count, clearTimer]);

  useEffect(() => {
    startTimer();
    return clearTimer;
  }, [startTimer, clearTimer]);

  // Scroll the active slide into view horizontally whenever the index
  // changes. Uses offsetLeft math (rather than scrollIntoView) so we can
  // land the slide flush with the container's left padding.
  useEffect(() => {
    const container = containerRef.current;
    const slide = slideRefs.current[activeIndex];
    if (!container || !slide) return;

    // Match the horizontal padding (px-3 = 12px) so the slide aligns
    // with the container's inner edge rather than getting clipped.
    const padding = 12;
    const left = slide.offsetLeft - container.offsetLeft - padding;
    container.scrollTo({ left, behavior: "smooth" });
  }, [activeIndex]);

  const handleIndicatorClick = (i) => {
    setActiveIndex(i);
    // Reset the auto-advance timer after a manual jump so the user gets
    // a fresh 4.5s window before the next tick fires.
    startTimer();
  };

  if (count === 0) return null;

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Promotions"
      onMouseEnter={clearTimer}
      onMouseLeave={startTimer}
    >
      <div
        ref={containerRef}
        className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-3 pb-2 pt-1"
      >
        {items.map((banner, i) => {
          const textColor = banner.textOn === "dark" ? "text-gray-900" : "text-white";
          const subColor =
            banner.textOn === "dark" ? "text-gray-800/90" : "text-white/90";

          return (
            <Link
              key={banner.id ?? i}
              to={banner.link || "#"}
              ref={(el) => {
                slideRefs.current[i] = el;
              }}
              className={`group relative flex w-11/12 shrink-0 snap-center overflow-hidden rounded-3xl bg-gradient-to-br p-6 shadow-lg sm:w-4/5 md:w-2/3 md:p-8 lg:w-1/2 ${banner.gradient || "from-violet-600 via-purple-600 to-fuchsia-500"}`}
              aria-label={banner.title}
              aria-roledescription="slide"
            >
              {banner.emoji ? (
                <span
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-7xl opacity-40 transition-opacity duration-300 group-hover:opacity-60 md:text-8xl"
                  aria-hidden="true"
                >
                  {banner.emoji}
                </span>
              ) : null}

              <div className="relative">
                <h3
                  className={`max-w-[70%] text-2xl font-extrabold leading-tight md:text-3xl ${textColor}`}
                >
                  {banner.title}
                </h3>
                {banner.subtitle ? (
                  <p
                    className={`mt-1 max-w-[70%] text-sm md:text-base ${subColor}`}
                  >
                    {banner.subtitle}
                  </p>
                ) : null}
                {banner.cta ? (
                  <span className="bounce-in mt-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-4 py-1.5 text-sm font-semibold text-violet-700 shadow">
                    {banner.cta} {"\u{2192}"}
                  </span>
                ) : null}
              </div>
            </Link>
          );
        })}
      </div>

      {count > 1 ? (
        <div
          role="tablist"
          aria-label="Banner navigation"
          className="mt-2 flex justify-center gap-1.5"
        >
          {items.map((banner, i) => {
            const isActive = i === activeIndex;
            return (
              <button
                key={banner.id ?? i}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Go to banner ${i + 1}`}
                onClick={() => handleIndicatorClick(i)}
                className={`h-1.5 rounded-full transition-all duration-300 ${isActive ? "w-6 bg-violet-600" : "w-1.5 bg-gray-300 hover:bg-gray-400"}`}
              />
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

export default BannerCarousel;
