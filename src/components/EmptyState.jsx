import styles from './EmptyState.module.css';

export function EmptyState({ message = 'No cars match your search and filters.', onReset }) {
  return (
    <div className={styles.emptyState}>
      <p>{message}</p>
      <button type="button" onClick={onReset}>
        Reset filters
      </button>
    </div>
  );
}
