import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { filtersReducer, parseSearchParams, toSearchParams } from '../state/filtersReducer';

export function useFiltersState() {
  const [searchParams, setSearchParams] = useSearchParams();

  const state = useMemo(() => parseSearchParams(searchParams), [searchParams]);

  // functional updater so it always reduces from RR's latest params, not a closed-over `state`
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
