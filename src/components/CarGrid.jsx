import { CarCard } from './CarCard';
import styles from './CarGrid.module.css';

export function CarGrid({ cars }) {
  return (
    <div className={styles.carGrid}>
      {cars.map((car) => (
        <CarCard key={car.id} car={car} />
      ))}
    </div>
  );
}
