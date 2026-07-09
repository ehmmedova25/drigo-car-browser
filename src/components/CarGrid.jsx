import { CarCard } from './CarCard';
import styles from './CarGrid.module.css';

export function CarGrid({ cars, isFavorite, onToggleFavorite }) {
  return (
    <div className={styles.carGrid}>
      {cars.map((car) => (
        <CarCard
          key={car.id}
          car={car}
          isFavorite={isFavorite(car.id)}
          onToggleFavorite={onToggleFavorite}
        />
      ))}
    </div>
  );
}
