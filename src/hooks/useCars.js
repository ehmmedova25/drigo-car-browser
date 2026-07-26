import { useCallback, useEffect, useState } from 'react';
import { getCars } from '../api/mockApi';

const WHOLE_CATALOG = { pageSize: 999 };

// Used where the full 12-car catalog is needed at once (compare tray, the
// compare page) rather than one filtered/paginated page — the mock catalog
// is small enough that this is just one extra request, not a real cost.
export function useCars() {
  const [state, setState] = useState({ status: 'loading', data: null, error: null });
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading', data: null, error: null });

    getCars(WHOLE_CATALOG)
      .then((result) => {
        if (!cancelled) setState({ status: 'success', data: result.items, error: null });
      })
      .catch((error) => {
        if (!cancelled) setState({ status: 'error', data: null, error });
      });

    return () => {
      cancelled = true;
    };
  }, [retryToken]);

  const retry = useCallback(() => setRetryToken((token) => token + 1), []);

  return { ...state, retry };
}
