export function filterCars(cars, filters) {
  const query = filters.search.trim().toLowerCase();

  return cars.filter((car) => {
    const matchesSearch = query === '' || car.name.toLowerCase().includes(query);
    const matchesTransmission = filters.transmission === 'All' || car.transmission === filters.transmission;
    const matchesType = filters.types.length === 0 || filters.types.includes(car.type);
    const matchesAvailability = !filters.availableOnly || car.available;
    const matchesSeats = filters.seats === 'All' || car.seats === filters.seats;
    const matchesPriceMin = filters.priceMin == null || car.pricePerDay >= filters.priceMin;
    const matchesPriceMax = filters.priceMax == null || car.pricePerDay <= filters.priceMax;
    const matchesFavorites = !filters.favoritesOnly || filters.favoriteIds.has(car.id);

    return (
      matchesSearch &&
      matchesTransmission &&
      matchesType &&
      matchesAvailability &&
      matchesSeats &&
      matchesPriceMin &&
      matchesPriceMax &&
      matchesFavorites
    );
  });
}

export function sortCars(cars, sortKey) {
  const result = [...cars];

  switch (sortKey) {
    case 'price-asc':
      return result.sort((a, b) => a.pricePerDay - b.pricePerDay);
    case 'price-desc':
      return result.sort((a, b) => b.pricePerDay - a.pricePerDay);
    case 'name-asc':
      return result.sort((a, b) => a.name.localeCompare(b.name));
    case 'name-desc':
      return result.sort((a, b) => b.name.localeCompare(a.name));
    default:
      return result;
  }
}
