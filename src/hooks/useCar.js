import { useCallback, useEffect, useState } from 'react';
import { getCar, peekCar } from '../api/mockApi';

function stateForId(id) {
  const cached = peekCar(id);
  // A cache hit renders immediately as 'success' (revalidated by the effect
  // below in the background); a miss falls back to the normal loading state.
  return cached ? { id, status: 'success', data: cached, error: null } : { id, status: 'loading', data: null, error: null };
}

export function useCar(id) {
  const [state, setState] = useState(() => stateForId(id));
  const [retryToken, setRetryToken] = useState(0);

  // The route param changed since the last render — same render-time reset
  // pattern as useCarsQuery, so we never show the previous car's data under
  // the new id while the effect's fetch is still in flight.
  if (id !== state.id) {
    setState(stateForId(id));
  }

  useEffect(() => {
    let cancelled = false;

    getCar(id)
      .then((data) => {
        if (!cancelled) setState({ id, status: 'success', data, error: null });
      })
      .catch((error) => {
        if (!cancelled) {
          setState((prev) => (prev.status === 'success' ? prev : { id, status: 'error', data: null, error }));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id, retryToken]);

  const retry = useCallback(() => setRetryToken((token) => token + 1), []);

  return { ...state, retry };
}
