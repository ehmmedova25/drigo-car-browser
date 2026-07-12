import { useEffect, useMemo, useRef, useState } from 'react';
import { useCarsContext } from '../context/CarsProvider';
import { useFiltersState } from '../hooks/useFiltersState';
import { useFavorites } from '../hooks/useFavorites';
import { useDebounce } from '../hooks/useDebounce';
import { filterCars, sortCars } from '../lib/carFilters';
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
  const { status, data: cars, error, retry } = useCarsContext();
  const { state, dispatch } = useFiltersState();
  const { favoriteIds, isFavorite, toggleFavorite } = useFavorites();

  const [searchInput, setSearchInput] = useState(state.search);
  const [priceMinInput, setPriceMinInput] = useState(priceToInput(state.priceMin));
  const [priceMaxInput, setPriceMaxInput] = useState(priceToInput(state.priceMax));

  // The URL can change from outside typing (back/forward, Reset, a pasted
  // link) — keep the raw inputs in sync with it whenever that happens.
  useEffect(() => setSearchInput(state.search), [state.search]);
  useEffect(() => setPriceMinInput(priceToInput(state.priceMin)), [state.priceMin]);
  useEffect(() => setPriceMaxInput(priceToInput(state.priceMax)), [state.priceMax]);

  const debouncedSearch = useDebounce(searchInput, 300);
  const debouncedPriceMin = useDebounce(priceMinInput, 300);
  const debouncedPriceMax = useDebounce(priceMaxInput, 300);

  // One consolidated effect/dispatch for every debounced field, so a single
  // setSearchParams call carries all of them — see useFiltersState for why
  // firing several dispatches in the same tick would clobber each other.
  //
  // Deliberately NOT depending on `dispatch`: React Router hands back a new
  // setSearchParams (and therefore a new `dispatch`) on every URL change, so
  // including it here re-fires this effect right after any other dispatch
  // (e.g. Reset) — while debouncedPriceMax/etc. are still their pre-reset
  // values (their own 300ms timers haven't caught up yet) — and silently
  // re-applies the stale price/search a moment later. `dispatch` always
  // performs the same operation regardless of its identity, so it's safe to
  // omit; this effect should only re-run when the debounced values change.
  // eslint-disable-next-line react-hooks/exhaustive-deps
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
    toolbarRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const filteredCars = useMemo(() => {
    if (!cars) return [];
    const filters = {
      search: state.search,
      transmission: state.transmission,
      types: state.types,
      availableOnly: state.availableOnly,
      seats: state.seats,
      priceMin: state.priceMin,
      priceMax: state.priceMax,
      favoritesOnly: state.favoritesOnly,
      favoriteIds,
    };
    return sortCars(filterCars(cars, filters), state.sort);
  }, [cars, state, favoriteIds]);

  const totalPages = Math.max(1, Math.ceil(filteredCars.length / PAGE_SIZE));
  const currentPage = Math.min(state.page, totalPages);

  // An out-of-range page (e.g. a deep link to ?page=9 after filters narrow
  // the results) gets corrected back into the URL, not just silently
  // clamped for this one render.
  useEffect(() => {
    if (state.page !== currentPage) {
      dispatch({ type: 'SET_PAGE', value: currentPage });
    }
  }, [state.page, currentPage, dispatch]);

  const pagedCars = filteredCars.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function handleReset() {
    dispatch({ type: 'RESET' });
    // If a debounced field (search/price) was typed into within the last
    // 300ms, its value never made it into the URL yet, so state.search/
    // priceMin/priceMax may already be at their default and the "sync from
    // URL" effects above won't fire to clear the input. Clear the raw
    // inputs directly so Reset is instant regardless of debounce timing.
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
            <h1 className={styles.heroTitle}>Car Browser</h1>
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

        {status === 'loading' && <CardGridSkeleton count={PAGE_SIZE} />}

        {status === 'error' && <ErrorState message={error.message} onRetry={retry} />}

        {status === 'success' && (
          <>
            <ResultsCounter shown={filteredCars.length} total={cars.length} />

            {filteredCars.length === 0 ? (
              <EmptyState message={emptyMessage} onReset={handleReset} />
            ) : (
              <>
                <CarGrid
                  cars={pagedCars}
                  isFavorite={isFavorite}
                  onToggleFavorite={toggleFavorite}
                  compareIds={state.compareIds}
                  onToggleCompare={(id) => dispatch({ type: 'TOGGLE_COMPARE', value: id })}
                />
                <Pagination
                  page={currentPage}
                  totalPages={totalPages}
                  onPageChange={(page) => dispatch({ type: 'SET_PAGE', value: page })}
                />
              </>
            )}
          </>
        )}
      </div>

      {status === 'success' && (
        <CompareTray
          compareIds={state.compareIds}
          cars={cars}
          onRemove={(id) => dispatch({ type: 'TOGGLE_COMPARE', value: id })}
          onClear={() => dispatch({ type: 'CLEAR_COMPARE' })}
        />
      )}
    </>
  );
}

export default CarListPage;
