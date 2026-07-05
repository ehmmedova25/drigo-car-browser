import styles from './SearchBar.module.css';

export function SearchBar({ value, onChange }) {
  return (
    <input
      type="text"
      className={styles.searchBox}
      placeholder="Search by car name..."
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Search cars by name"
    />
  );
}
