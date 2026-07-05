import styles from './CarCard.module.css';

export function CarCard({ car }) {
  return (
    <article className={styles.carCard}>
      <div className={styles.carCardHeader}>
        <h3>{car.name}</h3>
        <span className={`${styles.badge} ${car.available ? styles.badgeAvailable : styles.badgeUnavailable}`}>
          {car.available ? 'Available' : 'Unavailable'}
        </span>
      </div>
      <dl className={styles.carCardDetails}>
        <div>
          <dt>Type</dt>
          <dd>{car.type}</dd>
        </div>
        <div>
          <dt>Transmission</dt>
          <dd>{car.transmission}</dd>
        </div>
        <div>
          <dt>Seats</dt>
          <dd>{car.seats}</dd>
        </div>
      </dl>
      <p className={styles.carCardPrice}>
        ${car.pricePerDay} <span>/ day</span>
      </p>
    </article>
  );
}
