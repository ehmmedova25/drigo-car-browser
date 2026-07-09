import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { filtersReducer, parseSearchParams, toSearchParams } from '../state/filtersReducer';

export function useFiltersState() {
  const [searchParams, setSearchParams] = useSearchParams();

  const state = useMemo(() => parseSearchParams(searchParams), [searchParams]);

  // setSearchParams's functional-updater form is used (instead of closing
  // over `state`) so that several dispatches queued in the same tick don't
  // clobber each other — React Router does not merge same-tick updates the
  // way React's setState queue does.
  const dispatch = useCallback(
    (action) => {
      setSearchParams((prev) => toSearchParams(filtersReducer(parseSearchParams(prev), action)), {
        replace: true,
      });
    },
    [setSearchParams],
  );

  return { state, dispatch };
}
