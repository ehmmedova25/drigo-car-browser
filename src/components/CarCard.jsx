import styles from './CarCard.module.css';

function SeatsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="9" cy="8" r="3" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M3.5 19c0-3 2.5-5.5 5.5-5.5s5.5 2.5 5.5 5.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="16.5" cy="8.5" r="2.4" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M14.5 13.6c2.9.3 5 2.6 5 5.4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function AvailabilityIcon({ available }) {
  return available ? (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8 12.5l2.5 2.5L16 9.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
      <path d="M9 9l6 6M15 9l-6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

// cars.json has no image field, so photos are looked up here by car id.
const carPhotos = {
  1: '/cars/1.webp',
  2: '/cars/2.jpeg',
  3: '/cars/3.jpg',
  4: '/cars/4.jpg',
  5: '/cars/5.avif',
  6: '/cars/6.avif',
  7: '/cars/7.webp',
  8: '/cars/8.webp',
  9: '/cars/9.png',
  10: '/cars/10.avif',
  11: '/cars/11.png',
  12: '/cars/12.avif',
};

export function CarCard({ car }) {
  return (
    <article className={styles.carCard}>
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
    </article>
  );
}
