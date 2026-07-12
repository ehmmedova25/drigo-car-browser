import styles from './SkeletonCard.module.css';

export function SkeletonCard() {
  return (
    <div className={styles.skeletonCard} aria-hidden="true">
      <div className={`${styles.block} ${styles.title}`} />

      <div className={styles.chipRow}>
        <div className={`${styles.block} ${styles.chip}`} />
        <div className={`${styles.block} ${styles.chip}`} />
      </div>

      <div className={`${styles.block} ${styles.image}`} />

      <div className={styles.statRow}>
        <div className={`${styles.block} ${styles.stat}`} />
        <div className={`${styles.block} ${styles.stat}`} />
      </div>

      <div className={`${styles.block} ${styles.price}`} />
    </div>
  );
}
