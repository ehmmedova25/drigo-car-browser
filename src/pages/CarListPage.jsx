import { useEffect, useMemo, useRef, useState } from 'react';
import { useCarsQuery } from '../hooks/useCarsQuery';
import { useCarsContext } from '../context/CarsProvider';
import { useFiltersState } from '../hooks/useFiltersState';
import { useFavorites } from '../hooks/useFavorites';
import { useDebounce } from '../hooks/useDebounce';
import { SearchBar } from '../components/SearchBar';
import { Filters } from '../components/Filters';
import { CarGrid } from '../components/CarGrid';
import { ResultsCounter } from '../components/ResultsCounter';
import { EmptyState } from '../components/EmptyState';
import { CardGridSkeleton } from '../components/CardGridSkeleton';
import { ErrorState } from '../components/ErrorState';
import { Pagination } from '../components/Pagination';
import { CompareTray } from '../components/CompareTray';
import styles from './CarListPage.module.css';

const PAGE_SIZE = 6;

function priceToInput(price) {
  return price == null ? '' : String(price);
}

function inputToPrice(value) {
  if (value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function CarListPage() {
  const { state, dispatch } = useFiltersState();
  const { favoriteIds, isFavorite, toggleFavorite } = useFavorites();
  // The compare tray can hold cars from pages you're no longer on, so it
  // needs the full (small, 12-car) catalog, separate from the paginated query.
  const { data: allCars } = useCarsContext();

  const [searchInput, setSearchInput] = useState(state.search);
  const [priceMinInput, setPriceMinInput] = useState(priceToInput(state.priceMin));
  const [priceMaxInput, setPriceMaxInput] = useState(priceToInput(state.priceMax));

  useEffect(() => setSearchInput(state.search), [state.search]);
  useEffect(() => setPriceMinInput(priceToInput(state.priceMin)), [state.priceMin]);
  useEffect(() => setPriceMaxInput(priceToInput(state.priceMax)), [state.priceMax]);

  const debouncedSearch = useDebounce(searchInput, 300);
  const debouncedPriceMin = useDebounce(priceMinInput, 300);
  const debouncedPriceMax = useDebounce(priceMaxInput, 300);

  // dispatch deliberately left out of deps — its identity changes with the URL,
  // which would re-fire this using stale debounced values right after a reset
  useEffect(() => {
    dispatch({
      type: 'SET_DEBOUNCED_FILTERS',
      search: debouncedSearch,
      priceMin: inputToPrice(debouncedPriceMin),
      priceMax: inputToPrice(debouncedPriceMax),
    });
  }, [debouncedSearch, debouncedPriceMin, debouncedPriceMax]);

  const toolbarRef = useRef(null);
  function scrollToToolbar() {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    toolbarRef.current?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
  }

  const headingRef = useRef(null);
  // Runs once on mount (navigating here), not on every filter/page change —
  // this component doesn't unmount between those, only between route changes.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  // Only send favoriteIds to the "server" when they actually affect the
  // result, and in a stable sort order — otherwise toggling an unrelated
  // favorite would change the query's JSON key and trigger a needless refetch.
  const query = useMemo(
    () => ({
      search: state.search,
      transmission: state.transmission,
      types: state.types,
      availableOnly: state.availableOnly,
      seats: state.seats,
      priceMin: state.priceMin,
      priceMax: state.priceMax,
      favoritesOnly: state.favoritesOnly,
      favoriteIds: state.favoritesOnly ? [...favoriteIds].sort((a, b) => a - b) : [],
      sort: state.sort,
      page: state.page,
      pageSize: PAGE_SIZE,
    }),
    [state, favoriteIds],
  );

  const { data, error, isFetching, retry } = useCarsQuery(query);

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  // The requested page can be past the end once filters shrink the result
  // set (e.g. you were on page 3, then a filter leaves only 1 page) — snap
  // back to the last real page instead of rendering an empty page.
  useEffect(() => {
    if (data && state.page > totalPages) {
      dispatch({ type: 'SET_PAGE', value: totalPages });
    }
  }, [data, state.page, totalPages, dispatch]);

  function handleReset() {
    dispatch({ type: 'RESET' });
    setSearchInput('');
    setPriceMinInput('');
    setPriceMaxInput('');
  }

  let emptyMessage = 'No cars match your search and filters.';
  if (state.favoritesOnly && favoriteIds.size === 0) {
    emptyMessage = "You haven't favorited any cars yet — star one to add it here.";
  }

  return (
    <>
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.heroText}>
            <img src="/drigo-logo.svg" alt="Drigo" className={styles.heroLogo} />
            <p className={styles.heroEyebrow}>Search your</p>
            <h1 ref={headingRef} tabIndex={-1} className={styles.heroTitle}>
              Car Browser
            </h1>
            <p className={styles.heroSubtitle}>Search, filter, and sort available rental cars.</p>
            <button type="button" className={styles.heroCta} onClick={scrollToToolbar}>
              Get Started
            </button>
          </div>
          <div className={styles.heroArt}>
            <img src="/cars/9.png" alt="BMW 5 Series" className={styles.heroCarPhoto} />
          </div>
        </div>
      </section>

      <div className={styles.page}>
        <div className={styles.toolbar} ref={toolbarRef}>
          <SearchBar value={searchInput} onChange={setSearchInput} />
          <Filters
            transmission={state.transmission}
            onTransmissionChange={(value) => dispatch({ type: 'SET_TRANSMISSION', value })}
            types={state.types}
            onToggleType={(value) => dispatch({ type: 'TOGGLE_TYPE', value })}
            seats={state.seats}
            onSeatsChange={(value) => dispatch({ type: 'SET_SEATS', value })}
            availableOnly={state.availableOnly}
            onAvailableOnlyChange={(value) => dispatch({ type: 'SET_AVAILABLE_ONLY', value })}
            favoritesOnly={state.favoritesOnly}
            onFavoritesOnlyChange={(value) => dispatch({ type: 'SET_FAVORITES_ONLY', value })}
            sort={state.sort}
            onSortChange={(value) => dispatch({ type: 'SET_SORT', value })}
            priceMin={priceMinInput}
            priceMax={priceMaxInput}
            onPriceMinChange={setPriceMinInput}
            onPriceMaxChange={setPriceMaxInput}
            onReset={handleReset}
          />
        </div>

        {!data && !error && <CardGridSkeleton count={PAGE_SIZE} />}

        {!data && error && <ErrorState message={error.message} onRetry={retry} />}

        {data && (
          <>
            <ResultsCounter shown={data.items.length} total={data.total} isUpdating={isFetching} />

            {/* A background refetch (new filter/page) failed, but we still have the
                previous page's results to show — surface the error without
                throwing the list away. */}
            {error && <ErrorState message={error.message} onRetry={retry} />}

            {data.items.length === 0 ? (
              <EmptyState message={emptyMessage} onReset={handleReset} />
            ) : (
              <>
                <CarGrid
                  cars={data.items}
                  isFavorite={isFavorite}
                  onToggleFavorite={toggleFavorite}
                  compareIds={state.compareIds}
                  onToggleCompare={(id) => dispatch({ type: 'TOGGLE_COMPARE', value: id })}
                />
                <Pagination
                  page={state.page}
                  totalPages={totalPages}
                  onPageChange={(page) => dispatch({ type: 'SET_PAGE', value: page })}
                />
              </>
            )}
          </>
        )}
      </div>

      {data && allCars && (
        <CompareTray
          compareIds={state.compareIds}
          cars={allCars}
          onRemove={(id) => dispatch({ type: 'TOGGLE_COMPARE', value: id })}
          onClear={() => dispatch({ type: 'CLEAR_COMPARE' })}
        />
      )}
    </>
  );
}

export default CarListPage;
