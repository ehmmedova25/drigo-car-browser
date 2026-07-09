import styles from './ErrorState.module.css';

export function ErrorState({ message, onRetry }) {
  return (
    <div className={styles.errorState} role="alert">
      <p className={styles.errorTitle}>Something went wrong</p>
      <p className={styles.errorMessage}>{message}</p>
      <button type="button" onClick={onRetry}>
        Retry
      </button>
    </div>
  );
}
