import { Link } from 'react-router-dom';
import styles from './NotFound.module.css';

export function NotFound({ message = "We couldn't find that page.", linkLabel = 'Back to all cars' }) {
  return (
    <div className={styles.notFound}>
      <p className={styles.code}>404</p>
      <p className={styles.message}>{message}</p>
      <Link to="/" className={styles.link}>
        {linkLabel}
      </Link>
    </div>
  );
}

export default NotFound;
