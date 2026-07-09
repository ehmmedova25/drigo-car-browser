import styles from './LoadingState.module.css';

export function LoadingState() {
  return (
    <div className={styles.loadingState} role="status" aria-live="polite">
      <span className={styles.spinner} aria-hidden="true" />
      <p>Loading cars…</p>
    </div>
  );
}
