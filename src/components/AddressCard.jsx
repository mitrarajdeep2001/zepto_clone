/**
 * AddressCard — saved delivery address card with select / preview modes.
 *
 * Props:
 *  - address: { id, name, line, city, pincode }
 *  - selected?: boolean — highlights the card and shows the SELECTED pill.
 *  - onSelect?: (addressId) => void — when provided, the card becomes a
 *    keyboard-accessible clickable region (Enter / Space activate it).
 *
 * A small emoji icon on the left is picked from the address label so
 * common tags like Home / Work / Parents get a familiar visual anchor.
 */

const ICON_MAP = {
  Home: "\u{1F3E1}",
  Work: "\u{1F3E2}",
  Office: "\u{1F3E2}",
  Parents: "\u{1F46A}",
  Family: "\u{1F46A}",
};

function iconFor(name) {
  return ICON_MAP[name] ?? "\u{1F4CD}";
}

export default function AddressCard({ address, selected = false, onSelect }) {
  if (!address) return null;

  const { id, name, line, city, pincode } = address;
  const isClickable = typeof onSelect === "function";

  const baseClasses =
    "flex items-start gap-3 rounded-2xl border-2 bg-white p-4 transition-all cursor-pointer";
  const stateClasses = selected
    ? "border-violet-500 bg-violet-50/60 ring-1 ring-violet-200 shadow-sm"
    : "border-gray-100 hover:border-violet-300 hover:bg-violet-50/20";

  const handleClick = () => {
    if (isClickable) onSelect(id);
  };

  const handleKeyDown = (e) => {
    if (!isClickable) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect(id);
    }
  };

  const content = (
    <>
      <div
        className={`h-11 w-11 shrink-0 grid place-items-center rounded-xl text-xl ${
          selected
            ? "bg-violet-100 text-violet-700"
            : "bg-gray-50 text-gray-500"
        }`}
        aria-hidden="true"
      >
        {iconFor(name)}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-bold text-gray-900">{name}</span>
          {selected && (
            <span className="rounded-full bg-violet-600 text-white text-[9px] font-bold px-1.5 py-0.5">
              SELECTED
            </span>
          )}
        </div>
        <div className="text-sm text-gray-700 mt-1 line-clamp-2">{line}</div>
        <div className="text-xs text-gray-500 mt-0.5">
          {city} {"\u2013"} {pincode}
        </div>
      </div>

      <div
        className={`h-5 w-5 rounded-full border-2 grid place-items-center ${
          selected ? "border-violet-500" : "border-gray-300"
        }`}
        aria-hidden="true"
      >
        {selected && (
          <div className="h-2 w-2 rounded-full bg-violet-500" />
        )}
      </div>
    </>
  );

  if (isClickable) {
    return (
      <div
        className={`${baseClasses} ${stateClasses}`}
        role="button"
        tabIndex={0}
        aria-pressed={selected}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
      >
        {content}
      </div>
    );
  }

  return <div className={`${baseClasses} ${stateClasses}`}>{content}</div>;
}
