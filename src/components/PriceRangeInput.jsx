import styles from './PriceRangeInput.module.css';

export function PriceRangeInput({ min, max, onMinChange, onMaxChange }) {
  return (
    <div className={styles.priceRange}>
      <span>Price / day ($)</span>
      <div className={styles.inputs}>
        <input
          type="number"
          inputMode="numeric"
          min="0"
          placeholder="Min"
          value={min}
          onChange={(e) => onMinChange(e.target.value)}
          aria-label="Minimum price per day"
        />
        <span className={styles.dash} aria-hidden="true">
          –
        </span>
        <input
          type="number"
          inputMode="numeric"
          min="0"
          placeholder="Max"
          value={max}
          onChange={(e) => onMaxChange(e.target.value)}
          aria-label="Maximum price per day"
        />
      </div>
    </div>
  );
}
