import { useToast } from '../context/ToastProvider';
import styles from './ToastViewport.module.css';

export function ToastViewport() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className={styles.viewport} aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role={toast.type === 'error' ? 'alert' : 'status'}
          className={`${styles.toast} ${styles[toast.type] ?? ''}`}
        >
          <span>{toast.message}</span>
          <button type="button" className={styles.dismiss} onClick={() => removeToast(toast.id)} aria-label="Dismiss notification">
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
