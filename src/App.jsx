import { useEffect, useMemo, useRef, useState } from 'react';
import cars from './data/cars.json';
import { useDebouncedValue } from './hooks/useDebouncedValue';
import { SearchBar } from './components/SearchBar';
import { Filters } from './components/Filters';
import { CarGrid } from './components/CarGrid';
import { ResultsCounter } from './components/ResultsCounter';
import { EmptyState } from './components/EmptyState';
import styles from './App.module.css';

const DEFAULTS = {
  search: '',
  transmission: 'All',
  type: 'All',
  availableOnly: false,
  sort: 'none',
};

// Reads the current filter state out of the URL's query string.
// Used once, on first load, to seed React state.
function readStateFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return {
    search: params.get('q') ?? DEFAULTS.search,
    transmission: params.get('transmission') ?? DEFAULTS.transmission,
    type: params.get('type') ?? DEFAULTS.type,
    availableOnly: params.get('available') === 'true',
    sort: params.get('sort') ?? DEFAULTS.sort,
  };
}

// Turns filter state into a query string, omitting anything at its default
// so the URL stays clean (no ?transmission=All&type=All&... noise).
function buildSearchParams(state) {
  const params = new URLSearchParams();
  if (state.search) params.set('q', state.search);
  if (state.transmission !== DEFAULTS.transmission) params.set('transmission', state.transmission);
  if (state.type !== DEFAULTS.type) params.set('type', state.type);
  if (state.availableOnly) params.set('available', 'true');
  if (state.sort !== DEFAULTS.sort) params.set('sort', state.sort);
  return params;
}

function App() {
  const initial = useMemo(() => readStateFromUrl(), []);

  const [search, setSearch] = useState(initial.search);
  const [transmission, setTransmission] = useState(initial.transmission);
  const [type, setType] = useState(initial.type);
  const [availableOnly, setAvailableOnly] = useState(initial.availableOnly);
  const [sort, setSort] = useState(initial.sort);

  const debouncedSearch = useDebouncedValue(search, 300);
  // An empty box means "no filter" — there's no more typing to wait for,
  // so clearing it (by hand or via Reset) should apply instantly instead
  // of sitting through the debounce delay.
  const effectiveSearch = search === '' ? '' : debouncedSearch;

  // Set when a change originates from the browser's Back/Forward buttons,
  // so the next write-to-URL effect skips pushing a duplicate history entry.
  const isSyncingFromUrl = useRef(false);

  // "Get Started" just scrolls to the (always-visible) search card — it
  // never hides the filters, so the app still feels instant on load.
  const toolbarRef = useRef(null);
  function scrollToToolbar() {
    toolbarRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // Listen for Back/Forward navigation and restore state from the URL.
  useEffect(() => {
    function handlePopState() {
      const restored = readStateFromUrl();
      isSyncingFromUrl.current = true;
      setSearch(restored.search);
      setTransmission(restored.transmission);
      setType(restored.type);
      setAvailableOnly(restored.availableOnly);
      setSort(restored.sort);
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Whenever the (debounced) filter state changes, push it into the URL.
  useEffect(() => {
    if (isSyncingFromUrl.current) {
      isSyncingFromUrl.current = false;
      return;
    }
    const params = buildSearchParams({ search: effectiveSearch, transmission, type, availableOnly, sort });
    const query = params.toString();
    const newUrl = `${window.location.pathname}${query ? `?${query}` : ''}`;
    if (newUrl !== `${window.location.pathname}${window.location.search}`) {
      window.history.pushState(null, '', newUrl);
    }
  }, [effectiveSearch, transmission, type, availableOnly, sort]);

  const filteredCars = useMemo(() => {
    const query = effectiveSearch.trim().toLowerCase();

    let result = cars.filter((car) => {
      const matchesSearch = query === '' || car.name.toLowerCase().includes(query);
      const matchesTransmission = transmission === 'All' || car.transmission === transmission;
      const matchesType = type === 'All' || car.type === type;
      const matchesAvailability = !availableOnly || car.available;
      return matchesSearch && matchesTransmission && matchesType && matchesAvailability;
    });

    if (sort === 'price-asc') {
      result = [...result].sort((a, b) => a.pricePerDay - b.pricePerDay);
    } else if (sort === 'price-desc') {
      result = [...result].sort((a, b) => b.pricePerDay - a.pricePerDay);
    }

    return result;
  }, [effectiveSearch, transmission, type, availableOnly, sort]);

  function handleReset() {
    setSearch(DEFAULTS.search);
    setTransmission(DEFAULTS.transmission);
    setType(DEFAULTS.type);
    setAvailableOnly(DEFAULTS.availableOnly);
    setSort(DEFAULTS.sort);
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
          <SearchBar value={search} onChange={setSearch} />
          <Filters
            transmission={transmission}
            onTransmissionChange={setTransmission}
            type={type}
            onTypeChange={setType}
            availableOnly={availableOnly}
            onAvailableOnlyChange={setAvailableOnly}
            sort={sort}
            onSortChange={setSort}
          />
        </div>

        <ResultsCounter shown={filteredCars.length} total={cars.length} />

        {filteredCars.length === 0 ? (
          <EmptyState onReset={handleReset} />
        ) : (
          <CarGrid cars={filteredCars} />
        )}
      </div>
    </>
  );
}

export default App;
