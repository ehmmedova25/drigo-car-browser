import { ALLOWED } from '../state/filtersReducer';
import { PriceRangeInput } from './PriceRangeInput';
import styles from './Filters.module.css';

const TRANSMISSIONS = ALLOWED.transmissions;
const TYPES = ALLOWED.types;
const SEATS = ALLOWED.seats;
const SORTS = [
  { value: 'none', label: 'Default order' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'name-asc', label: 'Name: A to Z' },
  { value: 'name-desc', label: 'Name: Z to A' },
];

export function Filters({
  transmission,
  onTransmissionChange,
  types,
  onToggleType,
  seats,
  onSeatsChange,
  availableOnly,
  onAvailableOnlyChange,
  favoritesOnly,
  onFavoritesOnlyChange,
  sort,
  onSortChange,
  priceMin,
  priceMax,
  onPriceMinChange,
  onPriceMaxChange,
  onReset,
}) {
  return (
    <div className={styles.filters}>
      <label className={styles.filterField}>
        <span>Transmission</span>
        <select value={transmission} onChange={(e) => onTransmissionChange(e.target.value)}>
          {TRANSMISSIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>

      <div className={styles.filterField}>
        <span>Type</span>
        <details className={styles.typeDropdown}>
          <summary>{types.length === 0 ? 'All types' : `${types.length} selected`}</summary>
          <div className={styles.typePanel}>
            {TYPES.map((option) => (
              <label key={option} className={styles.checkboxOption}>
                <input type="checkbox" checked={types.includes(option)} onChange={() => onToggleType(option)} />
                <span>{option}</span>
              </label>
            ))}
          </div>
        </details>
      </div>

      <label className={styles.filterField}>
        <span>Seats</span>
        <select
          value={seats}
          onChange={(e) => onSeatsChange(e.target.value === 'All' ? 'All' : Number(e.target.value))}
        >
          <option value="All">All</option>
          {SEATS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>

      <PriceRangeInput min={priceMin} max={priceMax} onMinChange={onPriceMinChange} onMaxChange={onPriceMaxChange} />

      <label className={styles.filterField}>
        <span>Sort by</span>
        <select value={sort} onChange={(e) => onSortChange(e.target.value)}>
          {SORTS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <div className={styles.toggleGroup}>
        <label className={styles.filterToggle}>
          <input type="checkbox" checked={availableOnly} onChange={(e) => onAvailableOnlyChange(e.target.checked)} />
          <span>Available only</span>
        </label>

        <label className={styles.filterToggle}>
          <input
            type="checkbox"
            checked={favoritesOnly}
            onChange={(e) => onFavoritesOnlyChange(e.target.checked)}
          />
          <span>Favorites only</span>
        </label>

        <button type="button" className={styles.resetButton} onClick={onReset}>
          Reset filters
        </button>
      </div>
    </div>
  );
}
