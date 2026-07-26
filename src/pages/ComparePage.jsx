import { useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useCarsContext } from '../context/CarsProvider';
import { useFavorites } from '../hooks/useFavorites';
import { FavoriteButton } from '../components/FavoriteButton';
import { LoadingState } from '../components/LoadingState';
import { ErrorState } from '../components/ErrorState';
import { carPhotos } from '../data/carPhotos';
import { MAX_COMPARE } from '../state/filtersReducer';
import styles from './ComparePage.module.css';

const ROWS = [
  { label: 'Type', render: (car) => car.type },
  { label: 'Transmission', render: (car) => car.transmission },
  { label: 'Seats', render: (car) => `${car.seats} seats` },
  { label: 'Price / day', render: (car) => `$${car.pricePerDay}` },
  { label: 'Status', render: (car) => (car.available ? 'Available' : 'Unavailable') },
];

function parseIds(raw) {
  const ids = (raw ?? '')
    .split(',')
    .map((value) => Number.parseInt(value, 10))
    .filter((id) => Number.isInteger(id) && id > 0);
  return [...new Set(ids)].slice(0, MAX_COMPARE);
}

function ComparePage() {
  const [searchParams] = useSearchParams();
  const { status, data: cars, error, retry } = useCarsContext();
  const { isFavorite, toggleFavorite } = useFavorites();
  const location = useLocation();
  const navigate = useNavigate();

  const pageRef = useRef(null);
  useEffect(() => {
    pageRef.current?.focus();
  }, []);

  const canGoBack = location.key !== 'default';
  const backControl = canGoBack ? (
    <button type="button" className={styles.backLink} onClick={() => navigate(-1)}>
      ← Back to results
    </button>
  ) : (
    <Link to="/" className={styles.backLink}>
      ← Back to all cars
    </Link>
  );

  if (status === 'loading') {
    return (
      <div className={styles.page} ref={pageRef} tabIndex={-1}>
        {backControl}
        <LoadingState />
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className={styles.page} ref={pageRef} tabIndex={-1}>
        {backControl}
        <ErrorState message={error.message} onRetry={retry} />
      </div>
    );
  }

  const ids = parseIds(searchParams.get('ids'));
  const selectedCars = ids.map((id) => cars.find((car) => car.id === id)).filter(Boolean);

  if (selectedCars.length < 2) {
    return (
      <div className={styles.page} ref={pageRef} tabIndex={-1}>
        {backControl}
        <div className={styles.notEnough}>
          <p>Pick at least 2 cars from the list to compare them here.</p>
          <Link to="/" className={styles.browseLink}>
            Browse cars
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page} ref={pageRef} tabIndex={-1}>
      {backControl}
      <h1 className={styles.title}>Compare cars</h1>

      <div className={styles.table} style={{ '--columns': selectedCars.length }}>
        <div className={styles.headerRow}>
          <div className={styles.cornerCell} />
          {selectedCars.map((car) => (
            <div key={car.id} className={styles.carHeaderCell}>
              <FavoriteButton
                active={isFavorite(car.id)}
                onToggle={() => toggleFavorite(car.id)}
                className={styles.favoriteOverlay}
              />
              <img src={carPhotos[car.id]} alt={car.name} className={styles.thumb} />
              <Link to={`/cars/${car.id}`} className={styles.carName}>
                {car.name}
              </Link>
            </div>
          ))}
        </div>

        {ROWS.map((row) => (
          <div key={row.label} className={styles.row}>
            <div className={styles.rowLabel}>{row.label}</div>
            {selectedCars.map((car) => (
              <div key={car.id} className={styles.cell}>
                {row.render(car)}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default ComparePage;
