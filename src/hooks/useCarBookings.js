import { useEffect, useRef, useState } from 'react';
import { getCarBookings } from '../api/mockApi';

/**
 * Same stale-while-revalidate shape as useCarsQuery: keeps the previous
 * bookings on screen (isFetching flags a background refetch) instead of
 * wiping back to a loading state every time — used by EditBookingDialog to
 * show a "Checking availability…" indicator while re-validating a booking
 * edit, without hiding the calendar the user is looking at.
 */
export function useCarBookings(carId) {
  const [state, setState] = useState({ data: null, error: null, isFetching: true });
  const [retryToken, setRetryToken] = useState(0);
  const latestRequestId = useRef(0);

  useEffect(() => {
    const requestId = ++latestRequestId.current;
    setState((prev) => ({ ...prev, isFetching: true, error: null }));

    getCarBookings(carId)
      .then((data) => {
        if (requestId !== latestRequestId.current) return;
        setState({ data, error: null, isFetching: false });
      })
      .catch((error) => {
        if (requestId !== latestRequestId.current) return;
        setState((prev) => ({ ...prev, error, isFetching: false }));
      });
  }, [carId, retryToken]);

  const status = state.data ? 'success' : state.error ? 'error' : 'loading';

  return { ...state, status, retry: () => setRetryToken((token) => token + 1) };
}
