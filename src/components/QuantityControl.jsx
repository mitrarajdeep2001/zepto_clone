/**
 * QuantityControl — compact +/- control with the current quantity in
 * between, styled as a violet-to-fuchsia gradient pill.
 *
 * Props:
 *  - quantity: number — the currently displayed quantity
 *  - onIncrement: () => void — called when the plus button is tapped
 *  - onDecrement: () => void — called when the minus button is tapped
 *  - size: "sm" | "md" (default "md") — controls padding and font size
 *
 * The control is intended to be nested inside larger interactive
 * surfaces (typically a ProductCard wrapped in a Link). Each button
 * therefore stops click propagation and prevents the default action so
 * that tapping the control never navigates the parent link.
 */
function QuantityControl({
  quantity,
  onIncrement,
  onDecrement,
  size = "md",
}) {
  const containerSize =
    size === "sm"
      ? "text-xs h-8 min-w-[76px]"
      : "text-sm h-10 min-w-[100px]";

  const buttonSize = size === "sm" ? "w-8" : "w-10";

  const handle = (fn) => (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (typeof fn === "function") fn();
  };

  return (
    <div
      className={`inline-flex items-center justify-between rounded-lg bg-gradient-to-br from-violet-600 to-fuchsia-500 font-bold text-white shadow-sm ${containerSize}`}
    >
      <button
        type="button"
        aria-label="Decrease quantity"
        onClick={handle(onDecrement)}
        className={`flex h-full items-center justify-center rounded-l-lg leading-none transition-transform hover:bg-white/10 active:bg-white/20 active:scale-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${buttonSize}`}
      >
        <span aria-hidden="true">{"\u{2212}"}</span>
      </button>
      <span
        aria-live="polite"
        className="flex-1 select-none text-center tabular-nums"
      >
        {quantity}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        onClick={handle(onIncrement)}
        className={`flex h-full items-center justify-center rounded-r-lg leading-none transition-transform hover:bg-white/10 active:bg-white/20 active:scale-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${buttonSize}`}
      >
        <span aria-hidden="true">{"\u{002B}"}</span>
      </button>
    </div>
  );
}

export default QuantityControl;
