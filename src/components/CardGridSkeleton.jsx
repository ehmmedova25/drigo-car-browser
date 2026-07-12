import { SkeletonCard } from './SkeletonCard';
import gridStyles from './CarGrid.module.css';

export function CardGridSkeleton({ count = 6 }) {
  return (
    <div className={gridStyles.carGrid} aria-busy="true" aria-label="Loading cars">
      {Array.from({ length: count }, (_, index) => (
        <SkeletonCard key={index} />
      ))}
    </div>
  );
}
