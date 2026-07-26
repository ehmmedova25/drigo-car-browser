import { useCallback, useEffect, useState } from 'react';
import { getCarBookings } from '../api/mockApi';

export function useCarBookings(carId) {
  const [state, setState] = useState({ status: 'loading', data: [], error: null });
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading', data: [], error: null });

    getCarBookings(carId)
      .then((data) => {
        if (!cancelled) setState({ status: 'success', data, error: null });
      })
      .catch((error) => {
        if (!cancelled) setState({ status: 'error', data: [], error });
      });

    return () => {
      cancelled = true;
    };
  }, [carId, retryToken]);

  const retry = useCallback(() => setRetryToken((token) => token + 1), []);

  return { ...state, retry };
}
