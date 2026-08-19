import EmptyState from "../components/EmptyState.jsx";

/**
 * NotFoundPage — catch-all route rendered for any URL that doesn't match a
 * defined route. Displays a large gradient "404" wordmark above the shared
 * EmptyState so the page stays lightweight but still feels on-brand.
 */
function NotFoundPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <h1
        className="gradient-text text-center text-6xl font-extrabold"
        aria-hidden="true"
      >
        404
      </h1>
      <EmptyState
        icon={"\u{1F30C}"}
        title="404 · Page not found"
        message="This page took a wrong turn. Let's get you back home."
        actionLabel="Back to home"
        actionTo="/"
      />
    </div>
  );
}

export default NotFoundPage;
