import { Link } from 'react-router-dom';
import { FavoriteButton } from './FavoriteButton';
import { SeatsIcon, AvailabilityIcon } from './icons';
import { carPhotos } from '../data/carPhotos';
import styles from './CarCard.module.css';

export function CarCard({ car, isFavorite, onToggleFavorite, isComparing, onToggleCompare, compareFull }) {
  return (
    <article className={styles.carCard}>
      <FavoriteButton
        active={isFavorite}
        onToggle={() => onToggleFavorite(car.id)}
        className={styles.favoriteOverlay}
      />

      <Link to={`/cars/${car.id}`} className={styles.cardLink}>
        <h3>{car.name}</h3>

        <div className={styles.chipRow}>
          <span className={styles.chip}>{car.type}</span>
          <span className={styles.chip}>{car.transmission}</span>
        </div>

        <div className={styles.imageFrame}>
          <img src={carPhotos[car.id]} alt={car.name} />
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
      </Link>

      <label className={styles.compareToggle}>
        <input
          type="checkbox"
          checked={isComparing}
          disabled={!isComparing && compareFull}
          onChange={() => onToggleCompare(car.id)}
        />
        <span>{!isComparing && compareFull ? 'Compare (tray full)' : 'Compare'}</span>
      </label>
    </article>
  );
}
