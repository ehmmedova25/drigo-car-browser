import { useEffect, useRef, useState } from 'react';
import { getCars } from '../api/mockApi';

/**
 * Fetches one page of cars for a query object built from the URL state.
 * `data` is kept across query changes (instead of being cleared to null)
 * so the grid doesn't flash back to a skeleton on every keystroke/filter
 * change — `isFetching` drives a small "Updating…" indicator instead.
 */
export function useCarsQuery(query) {
  const [state, setState] = useState({ data: null, error: null, isFetching: true });
  const [retryToken, setRetryToken] = useState(0);
  const latestRequestId = useRef(0);

  // `query` is a fresh object every render, so we key the effect off its
  // serialized contents instead — this is also what makes the "guard"
  // possible in the first place: without it, every filter change would
  // fire a brand new 600-1200ms request, and because the delay is random,
  // an earlier request can resolve *after* a later one. Example: you type
  // "b" then quickly "bm" — the "b" request (say it lands after 1100ms)
  // can resolve after the "bm" request (say it lands after 650ms) and
  // silently overwrite the correct "bm" results with stale "b" results.
  const key = JSON.stringify(query);

  useEffect(() => {
    const requestId = ++latestRequestId.current;
    setState((prev) => ({ ...prev, isFetching: true, error: null }));

    getCars(query)
      .then((result) => {
        if (requestId !== latestRequestId.current) return; // a newer request already won
        setState({ data: result, error: null, isFetching: false });
      })
      .catch((error) => {
        if (requestId !== latestRequestId.current) return;
        setState((prev) => ({ ...prev, error, isFetching: false }));
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, retryToken]);

  return { ...state, retry: () => setRetryToken((token) => token + 1) };
}
