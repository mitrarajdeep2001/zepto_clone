import { useCallback, useEffect, useRef, useState } from "react";

/**
 * useAsync — a tiny wrapper around an async function that manages
 * `{ data, loading, error }` state and cleanly handles component unmounts.
 *
 * Usage:
 *   const { data, loading, error, refetch } = useAsync(
 *     ({ signal }) => api.getProducts({ signal }),
 *     [dep1, dep2],
 *   );
 *
 * The callback receives an object with an `AbortSignal` so it can be
 * threaded through `fetch()`. When the component unmounts (or the deps
 * change) the in-flight request is aborted and any late resolution is
 * discarded — no stale state updates and no memory leaks.
 *
 * Deps follow the same rules as `useEffect`. If you close over changing
 * values, list them; otherwise pass an empty array for a one-shot fetch.
 */
export function useAsync(asyncFn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const asyncFnRef = useRef(asyncFn);

  // Always call the freshest version of the function without re-triggering
  // effects when the caller passes a new closure each render.
  asyncFnRef.current = asyncFn;

  const run = useCallback(
    async (controller) => {
      setState({ data: null, loading: true, error: null });
      try {
        const result = await asyncFnRef.current({ signal: controller.signal });
        if (!controller.signal.aborted) {
          setState({ data: result, loading: false, error: null });
        }
      } catch (err) {
        if (controller.signal.aborted || err?.name === "AbortError") return;
        setState({ data: null, loading: false, error: err });
      }
    },
    // Deps are the caller's contract; keep them intentional.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    deps,
  );

  useEffect(() => {
    const controller = new AbortController();
    run(controller);
    return () => controller.abort();
  }, [run]);

  const refetch = useCallback(() => {
    const controller = new AbortController();
    run(controller);
    return () => controller.abort();
  }, [run]);

  return { ...state, refetch };
}
