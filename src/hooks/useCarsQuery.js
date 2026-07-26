import { useEffect, useRef, useState } from 'react';
import { getCars, peekCars } from '../api/mockApi';

/**
 * Fetches one page of cars for a query object built from the URL state.
 * `data` is kept across query changes (instead of being cleared to null)
 * so the grid doesn't flash back to a skeleton on every keystroke/filter
 * change — `isFetching` drives a small "Updating…" indicator instead.
 *
 * `query` is a fresh object every render, so everything below is keyed off
 * its serialized contents (`key`) instead of its identity. That's also what
 * makes the stale-result guard possible: without it, every filter change
 * fires a brand new 600-1200ms request, and because the delay is random, an
 * earlier request can resolve *after* a later one. Example: you type "b"
 * then quickly "bm" — the "b" request (say it lands after 1100ms) can
 * resolve after the "bm" request (say it lands after 650ms) and silently
 * overwrite the correct "bm" results with stale "b" results. `latestRequestId`
 * guards against exactly that: a response is only applied if it's still the
 * most recent one in flight.
 */
export function useCarsQuery(query) {
  const key = JSON.stringify(query);
  const [state, setState] = useState(() => ({ data: peekCars(query), key, error: null, isFetching: true }));
  const [retryToken, setRetryToken] = useState(0);
  const latestRequestId = useRef(0);

  // The query changed since the last render: if we've already cached this
  // exact query, show it immediately (this is the "renders instantly"
  // half of stale-while-revalidate) instead of waiting for the effect
  // below — which still runs and revalidates in the background either way.
  if (key !== state.key) {
    const cached = peekCars(query);
    setState({ data: cached ?? state.data, key, error: null, isFetching: true });
  }

  useEffect(() => {
    const requestId = ++latestRequestId.current;

    getCars(query)
      .then((result) => {
        if (requestId !== latestRequestId.current) return; // a newer request already won
        setState((prev) => ({ ...prev, data: result, error: null, isFetching: false }));
      })
      .catch((error) => {
        if (requestId !== latestRequestId.current) return;
        setState((prev) => ({ ...prev, error, isFetching: false }));
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, retryToken]);

  return { data: state.data, error: state.error, isFetching: state.isFetching, retry: () => setRetryToken((token) => token + 1) };
}
