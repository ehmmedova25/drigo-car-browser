import styles from './ResultsCounter.module.css';

export function ResultsCounter({ shown, total, isUpdating }) {
  return (
    <p className={styles.resultsCounter} aria-live="polite">
      Showing <strong>{shown}</strong> of <strong>{total}</strong> cars
      {isUpdating && <span className={styles.updating}> · updating…</span>}
    </p>
  );
}
