import { describe, expect, it } from 'vitest';
import { filterCars, sortCars } from './carFilters';

const cars = [
  { id: 1, name: 'Toyota Corolla', type: 'Sedan', transmission: 'Automatic', seats: 5, pricePerDay: 35, available: true },
  { id: 2, name: 'Hyundai Accent', type: 'Economy', transmission: 'Manual', seats: 5, pricePerDay: 28, available: true },
  { id: 3, name: 'Kia Sportage', type: 'SUV', transmission: 'Automatic', seats: 5, pricePerDay: 55, available: false },
  { id: 4, name: 'Toyota Land Cruiser', type: 'SUV', transmission: 'Automatic', seats: 7, pricePerDay: 150, available: true },
];

const baseFilters = {
  search: '',
  transmission: 'All',
  types: [],
  availableOnly: false,
  seats: 'All',
  priceMin: null,
  priceMax: null,
  favoritesOnly: false,
  favoriteIds: new Set(),
};

describe('filterCars', () => {
  it('returns everything when every filter is at its default', () => {
    expect(filterCars(cars, baseFilters)).toHaveLength(4);
  });

  it('ANDs multiple filters together instead of ORing them', () => {
    const result = filterCars(cars, {
      ...baseFilters,
      transmission: 'Automatic',
      types: ['SUV'],
      availableOnly: true,
    });
    expect(result.map((c) => c.id)).toEqual([4]);
  });

  it('narrows further as more filters are added, never widens', () => {
    const withType = filterCars(cars, { ...baseFilters, types: ['SUV'] });
    const withTypeAndAvailability = filterCars(cars, { ...baseFilters, types: ['SUV'], availableOnly: true });
    expect(withTypeAndAvailability.length).toBeLessThanOrEqual(withType.length);
  });

  it('matches search case-insensitively against the name', () => {
    const result = filterCars(cars, { ...baseFilters, search: 'toyota' });
    expect(result.map((c) => c.id).sort()).toEqual([1, 4]);
  });

  it('treats an empty type selection as "match all", not "match none"', () => {
    expect(filterCars(cars, { ...baseFilters, types: [] })).toHaveLength(4);
  });

  it('filters by a price range', () => {
    const result = filterCars(cars, { ...baseFilters, priceMin: 30, priceMax: 60 });
    expect(result.map((c) => c.id).sort()).toEqual([1, 3]);
  });

  it('filters by exact seat count', () => {
    const result = filterCars(cars, { ...baseFilters, seats: 7 });
    expect(result.map((c) => c.id)).toEqual([4]);
  });

  it('filters to favorites only using the provided id set', () => {
    const result = filterCars(cars, { ...baseFilters, favoritesOnly: true, favoriteIds: new Set([2, 3]) });
    expect(result.map((c) => c.id).sort()).toEqual([2, 3]);
  });
});

describe('sortCars', () => {
  it('sorts by price ascending', () => {
    expect(sortCars(cars, 'price-asc').map((c) => c.id)).toEqual([2, 1, 3, 4]);
  });

  it('sorts by price descending', () => {
    expect(sortCars(cars, 'price-desc').map((c) => c.id)).toEqual([4, 3, 1, 2]);
  });

  it('sorts by name A to Z', () => {
    expect(sortCars(cars, 'name-asc').map((c) => c.name)).toEqual([
      'Hyundai Accent',
      'Kia Sportage',
      'Toyota Corolla',
      'Toyota Land Cruiser',
    ]);
  });

  it('sorts by name Z to A', () => {
    expect(sortCars(cars, 'name-desc').map((c) => c.name)).toEqual([
      'Toyota Land Cruiser',
      'Toyota Corolla',
      'Kia Sportage',
      'Hyundai Accent',
    ]);
  });

  it('does not mutate the input array', () => {
    const original = [...cars];
    sortCars(cars, 'price-desc');
    expect(cars).toEqual(original);
  });
});
