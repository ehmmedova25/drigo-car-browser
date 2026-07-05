import styles from './Filters.module.css';

const TRANSMISSIONS = ['All', 'Automatic', 'Manual'];
const TYPES = ['All', 'Economy', 'Sedan', 'SUV', 'Luxury'];
const SORTS = [
  { value: 'none', label: 'Default order' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
];

export function Filters({
  transmission,
  onTransmissionChange,
  type,
  onTypeChange,
  availableOnly,
  onAvailableOnlyChange,
  sort,
  onSortChange,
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

      <label className={styles.filterField}>
        <span>Type</span>
        <select value={type} onChange={(e) => onTypeChange(e.target.value)}>
          {TYPES.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>

      <label className={styles.filterField}>
        <span>Sort by price</span>
        <select value={sort} onChange={(e) => onSortChange(e.target.value)}>
          {SORTS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label className={styles.filterToggle}>
        <input
          type="checkbox"
          checked={availableOnly}
          onChange={(e) => onAvailableOnlyChange(e.target.checked)}
        />
        <span>Available only</span>
      </label>
    </div>
  );
}
