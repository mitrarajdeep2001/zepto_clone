import { Link } from "react-router-dom";

/**
 * EmptyState — friendly empty-state block for lists and pages.
 *
 * Props:
 *  - icon: optional emoji string or React node. Falls back to a shopping
 *    bags emoji when omitted.
 *  - title: bold heading string.
 *  - message: muted supporting text below the title.
 *  - actionLabel: label for the primary action button (optional).
 *  - actionTo: react-router route the action button links to. The button
 *    is only rendered when both actionLabel and actionTo are supplied.
 */
export default function EmptyState({
  icon,
  title,
  message,
  actionLabel,
  actionTo,
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center px-6 py-16">
      <div
        className="mb-5 grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br from-violet-100 to-fuchsia-100 text-5xl shadow-inner bounce-in"
        aria-hidden="true"
      >
        {icon ?? "\u{1F6CD}\u{FE0F}"}
      </div>
      {title && (
        <h2 className="text-xl font-bold text-gray-900 mb-2">{title}</h2>
      )}
      {message && (
        <p className="text-sm text-gray-500 max-w-sm mb-6 leading-relaxed">
          {message}
        </p>
      )}
      {actionTo && actionLabel && (
        <Link
          to={actionTo}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/30 hover:shadow-xl hover:from-violet-700 hover:to-fuchsia-600 transition-all active:scale-95"
        >
          {actionLabel} {"\u2192"}
        </Link>
      )}
    </div>
  );
}
