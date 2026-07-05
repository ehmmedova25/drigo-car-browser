import { useMemo, useState } from 'react';
import cars from './data/cars.json';
import { useDebouncedValue } from './hooks/useDebouncedValue';
import { SearchBar } from './components/SearchBar';
import { Filters } from './components/Filters';
import { CarGrid } from './components/CarGrid';
import { ResultsCounter } from './components/ResultsCounter';
import { EmptyState } from './components/EmptyState';
import './App.css';

function App() {
  const [search, setSearch] = useState('');
  const [transmission, setTransmission] = useState('All');
  const [type, setType] = useState('All');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sort, setSort] = useState('none');

  const debouncedSearch = useDebouncedValue(search, 300);

  const filteredCars = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();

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
  }, [debouncedSearch, transmission, type, availableOnly, sort]);

  function handleReset() {
    setSearch('');
    setTransmission('All');
    setType('All');
    setAvailableOnly(false);
    setSort('none');
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>Car Browser</h1>
        <p>Search, filter, and sort available rental cars.</p>
      </header>

      <div className="toolbar">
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
  );
}

export default App;
