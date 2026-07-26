import { useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { NotFoundError } from '../api/mockApi';
import { useCar } from '../hooks/useCar';
import { useCarBookings } from '../hooks/useCarBookings';
import { useFavorites } from '../hooks/useFavorites';
import { FavoriteButton } from '../components/FavoriteButton';
import { SeatsIcon, AvailabilityIcon } from '../components/icons';
import { LoadingState } from '../components/LoadingState';
import { ErrorState } from '../components/ErrorState';
import { DateRangePicker } from '../components/DateRangePicker';
import { carPhotos } from '../data/carPhotos';
import { NotFound } from './NotFound';
import styles from './CarDetailPage.module.css';

function CarDetailPage() {
  const { id } = useParams();
  const { status, data: car, error, retry } = useCar(id);
  const carBookings = useCarBookings(id);
  const { isFavorite, toggleFavorite } = useFavorites();
  const location = useLocation();
  const navigate = useNavigate();

  const canGoBack = location.key !== 'default';

  const pageRef = useRef(null);
  // Keyed on `id`, not mount: navigating from one car's detail page to
  // another reuses this same component instance (the route pattern
  // doesn't change), so a mount-only effect would miss it.
  useEffect(() => {
    pageRef.current?.focus();
  }, [id]);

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
    if (error instanceof NotFoundError) {
      return <NotFound message={`We couldn't find a car with id "${id}".`} />;
    }
    return (
      <div className={styles.page} ref={pageRef} tabIndex={-1}>
        {backControl}
        <ErrorState message={error.message} onRetry={retry} />
      </div>
    );
  }

  return (
    <div className={styles.page} ref={pageRef} tabIndex={-1}>
      {backControl}

      <div className={styles.detailCard}>
        <FavoriteButton
          active={isFavorite(car.id)}
          onToggle={() => toggleFavorite(car.id)}
          className={styles.favoriteOverlay}
        />

        <div className={styles.imageFrame}>
          <img src={carPhotos[car.id]} alt={car.name} />
        </div>

        <div className={styles.info}>
          <h1 className={styles.title}>{car.name}</h1>

          <div className={styles.chipRow}>
            <span className={styles.chip}>{car.type}</span>
            <span className={styles.chip}>{car.transmission}</span>
          </div>

          <div className={styles.statRow}>
            <div className={styles.statBox}>
              <span className={styles.statIcon}>
                <SeatsIcon />
              </span>
              <span className={styles.statLabel}>capacity</span>
              <span className={styles.statValue}>{car.seats} seats</span>
            </div>

            <div className={`${styles.statBox} ${car.available ? styles.statAvailable : styles.statUnavailable}`}>
              <span className={styles.statIcon}>
                <AvailabilityIcon available={car.available} />
              </span>
              <span className={styles.statLabel}>status</span>
              <span className={styles.statValue}>{car.available ? 'Available' : 'Unavailable'}</span>
            </div>
          </div>

          <hr className={styles.divider} />

          <div className={styles.priceRow}>
            <span className={styles.priceLabel}>starting from</span>
            <span className={styles.priceValue}>
              ${car.pricePerDay} <span>/ day</span>
            </span>
          </div>

          {car.available && (
            <Link to={`/cars/${car.id}/book`} className={styles.bookButton}>
              Book this car
            </Link>
          )}
        </div>
      </div>

      {car.available && carBookings.status === 'success' && (
        <div className={styles.availabilityCard}>
          <h2 className={styles.availabilityTitle}>Availability</h2>
          <p className={styles.availabilityHint}>Dates already booked by someone else are crossed out.</p>
          <DateRangePicker bookings={carBookings.data} readOnly />
        </div>
      )}
    </div>
  );
}

export default CarDetailPage;
