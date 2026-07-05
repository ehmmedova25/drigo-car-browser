import styles from './EmptyState.module.css';

export function EmptyState({ onReset }) {
  return (
    <div className={styles.emptyState}>
      <p>No cars match your search and filters.</p>
      <button type="button" onClick={onReset}>
        Reset filters
      </button>
    </div>
  );
}
