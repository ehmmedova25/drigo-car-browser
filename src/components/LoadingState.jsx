import styles from './LoadingState.module.css';

export function LoadingState({ message = 'Loading cars…' }) {
  return (
    <div className={styles.loadingState} role="status" aria-live="polite">
      <span className={styles.spinner} aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
}
