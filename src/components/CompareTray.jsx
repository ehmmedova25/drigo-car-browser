import { Link } from 'react-router-dom';
import styles from './CompareTray.module.css';

export function CompareTray({ compareIds, cars, onRemove, onClear }) {
  if (compareIds.length === 0) return null;

  const selectedCars = compareIds.map((id) => cars.find((car) => car.id === id)).filter(Boolean);
  const canCompare = selectedCars.length >= 2;

  return (
    <div className={styles.tray} role="region" aria-label="Compare tray">
      <div className={styles.chips}>
        {selectedCars.map((car) => (
          <span key={car.id} className={styles.chip}>
            {car.name}
            <button
              type="button"
              onClick={() => onRemove(car.id)}
              aria-label={`Remove ${car.name} from comparison`}
            >
              ×
            </button>
          </span>
        ))}
      </div>

      <div className={styles.actions}>
        <button type="button" className={styles.clearButton} onClick={onClear}>
          Clear
        </button>
        {canCompare ? (
          <Link to={`/compare?ids=${compareIds.join(',')}`} className={styles.compareButton}>
            Compare ({selectedCars.length})
          </Link>
        ) : (
          <span className={styles.hint}>Pick one more to compare</span>
        )}
      </div>
    </div>
  );
}
