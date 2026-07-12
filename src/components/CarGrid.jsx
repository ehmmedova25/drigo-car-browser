import { CarCard } from './CarCard';
import { MAX_COMPARE } from '../state/filtersReducer';
import styles from './CarGrid.module.css';

export function CarGrid({ cars, isFavorite, onToggleFavorite, compareIds, onToggleCompare }) {
  return (
    <div className={styles.carGrid}>
      {cars.map((car) => (
        <CarCard
          key={car.id}
          car={car}
          isFavorite={isFavorite(car.id)}
          onToggleFavorite={onToggleFavorite}
          isComparing={compareIds.includes(car.id)}
          onToggleCompare={onToggleCompare}
          compareFull={compareIds.length >= MAX_COMPARE}
        />
      ))}
    </div>
  );
}
