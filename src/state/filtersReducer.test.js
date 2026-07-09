import { describe, expect, it } from 'vitest';
import { DEFAULTS, filtersReducer, parseSearchParams, toSearchParams } from './filtersReducer';

describe('filtersReducer', () => {
  it('resets the page to 1 when a filter changes', () => {
    const onPage3 = { ...DEFAULTS, page: 3 };
    const next = filtersReducer(onPage3, { type: 'SET_TRANSMISSION', value: 'Manual' });
    expect(next.page).toBe(1);
    expect(next.transmission).toBe('Manual');
  });

  it('does not reset the page when the page itself changes', () => {
    const next = filtersReducer(DEFAULTS, { type: 'SET_PAGE', value: 3 });
    expect(next.page).toBe(3);
  });

  it('returns the same state reference for a no-op change', () => {
    const state = { ...DEFAULTS, transmission: 'Manual' };
    const next = filtersReducer(state, { type: 'SET_TRANSMISSION', value: 'Manual' });
    expect(next).toBe(state);
  });

  it('toggles a type in and out of the multi-select list', () => {
    const added = filtersReducer(DEFAULTS, { type: 'TOGGLE_TYPE', value: 'SUV' });
    expect(added.types).toEqual(['SUV']);
    const removed = filtersReducer(added, { type: 'TOGGLE_TYPE', value: 'SUV' });
    expect(removed.types).toEqual([]);
  });

  it('swaps priceMin/priceMax when min is greater than max', () => {
    const next = filtersReducer(DEFAULTS, {
      type: 'SET_DEBOUNCED_FILTERS',
      search: '',
      priceMin: 100,
      priceMax: 20,
    });
    expect(next.priceMin).toBe(20);
    expect(next.priceMax).toBe(100);
  });
});

describe('parseSearchParams', () => {
  it('falls back to defaults for a non-numeric page', () => {
    const state = parseSearchParams(new URLSearchParams('page=abc'));
    expect(state.page).toBe(1);
  });

  it('clamps a negative or zero page to 1', () => {
    expect(parseSearchParams(new URLSearchParams('page=-3')).page).toBe(1);
    expect(parseSearchParams(new URLSearchParams('page=0')).page).toBe(1);
  });

  it('drops unknown type values instead of matching nothing', () => {
    const state = parseSearchParams(new URLSearchParams('type=SUV&type=Bogus'));
    expect(state.types).toEqual(['SUV']);
  });

  it('ignores an out-of-range seats value', () => {
    const state = parseSearchParams(new URLSearchParams('seats=99'));
    expect(state.seats).toBe('All');
  });

  it('ignores a non-numeric price', () => {
    const state = parseSearchParams(new URLSearchParams('priceMin=xyz'));
    expect(state.priceMin).toBeNull();
  });

  it('round-trips through toSearchParams for a non-default state', () => {
    const state = {
      ...DEFAULTS,
      search: 'toyota',
      transmission: 'Manual',
      types: ['SUV', 'Luxury'],
      availableOnly: true,
      seats: 5,
      priceMin: 20,
      priceMax: 80,
      sort: 'price-asc',
      favoritesOnly: true,
      page: 2,
    };
    const roundTripped = parseSearchParams(toSearchParams(state));
    expect(roundTripped).toEqual(state);
  });

  it('omits default values from the serialized params', () => {
    const params = toSearchParams(DEFAULTS);
    expect(params.toString()).toBe('');
  });
});
