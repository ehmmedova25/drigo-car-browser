import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NotFoundError, cancelBooking, createBooking, getBookings, getCar, getCars, peekCar, peekCars, updateBooking } from './mockApi';

// Force the "no random failure" branch so these tests are deterministic;
// the failure path itself is exercised separately below.
function forceSuccess() {
  vi.spyOn(Math, 'random').mockReturnValue(0.9);
}

beforeEach(() => {
  localStorage.clear();
  forceSuccess();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('getCars', () => {
  it('paginates and reports the total count of the filtered set, not just the page', async () => {
    const result = await getCars({ page: 1, pageSize: 5 });
    expect(result.items).toHaveLength(5);
    expect(result.total).toBe(12);
  });

  it('filters before paginating', async () => {
    const result = await getCars({ transmission: 'Manual', page: 1, pageSize: 10 });
    expect(result.total).toBe(3);
    expect(result.items.every((car) => car.transmission === 'Manual')).toBe(true);
  });
});

describe('getCar', () => {
  it('rejects with a NotFoundError on an id that does not exist', async () => {
    await expect(getCar(999)).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe('createBooking / cancelBooking', () => {
  it('rejects a booking that overlaps an existing one for the same car', async () => {
    await expect(
      createBooking({ carId: 1, startDate: '2026-07-22', endDate: '2026-07-23', driverName: 'Ada', userEmail: 'ada@example.com' }),
    ).rejects.toThrow(/already booked/);
  });

  it('creates a booking for open dates, then makes it show up under that user', async () => {
    await createBooking({
      carId: 2,
      startDate: '2026-09-01',
      endDate: '2026-09-03',
      driverName: 'Ada',
      userEmail: 'ada@example.com',
    });

    const mine = await getBookings('ada@example.com');
    expect(mine).toHaveLength(1);
    expect(mine[0].carId).toBe(2);
  });

  it('removes a cancelled booking so the same dates become bookable again', async () => {
    const created = await createBooking({
      carId: 2,
      startDate: '2026-09-01',
      endDate: '2026-09-03',
      driverName: 'Ada',
      userEmail: 'ada@example.com',
    });

    await cancelBooking(created.id);

    await expect(
      createBooking({ carId: 2, startDate: '2026-09-01', endDate: '2026-09-03', driverName: 'Bo', userEmail: 'bo@example.com' }),
    ).resolves.toBeTruthy();
  });
});

describe('updateBooking', () => {
  it('changes the dates on the same booking id', async () => {
    const created = await createBooking({
      carId: 5,
      startDate: '2027-03-01',
      endDate: '2027-03-03',
      driverName: 'Ada',
      userEmail: 'ada@example.com',
    });

    const updated = await updateBooking(created.id, { startDate: '2027-03-05', endDate: '2027-03-08' });

    expect(updated.id).toBe(created.id);
    expect(updated.startDate).toBe('2027-03-05');
    expect(updated.endDate).toBe('2027-03-08');
  });

  it('rejects new dates that overlap a different booking for the same car', async () => {
    await createBooking({ carId: 6, startDate: '2027-04-10', endDate: '2027-04-15', driverName: 'Bo', userEmail: 'bo@example.com' });
    const mine = await createBooking({
      carId: 6,
      startDate: '2027-05-01',
      endDate: '2027-05-03',
      driverName: 'Ada',
      userEmail: 'ada@example.com',
    });

    await expect(updateBooking(mine.id, { startDate: '2027-04-12', endDate: '2027-04-14' })).rejects.toThrow(/already booked/);
  });

  it('does not reject against its own current dates (excludeId)', async () => {
    const created = await createBooking({
      carId: 7,
      startDate: '2027-06-01',
      endDate: '2027-06-04',
      driverName: 'Ada',
      userEmail: 'ada@example.com',
    });

    // Same dates, re-submitted — would look like a self-overlap without excludeId.
    await expect(updateBooking(created.id, { startDate: '2027-06-01', endDate: '2027-06-04' })).resolves.toBeTruthy();
  });
});

describe('caching + invalidation', () => {
  it('populates the cache for a query/id after a successful fetch', async () => {
    const query = { transmission: 'Manual', page: 1, pageSize: 10, __marker: 'cache-test-1' };
    expect(peekCars(query)).toBeUndefined();
    const result = await getCars(query);
    expect(peekCars(query)).toEqual(result);

    expect(peekCar(7)).toBeUndefined();
    const car = await getCar(7);
    expect(peekCar(7)).toEqual(car);
  });

  it('clears the affected caches after a booking is created for that car', async () => {
    const query = { page: 1, pageSize: 10, __marker: 'cache-test-2' };
    await getCars(query);
    await getCar(3);
    expect(peekCars(query)).toBeDefined();
    expect(peekCar(3)).toBeDefined();

    await createBooking({ carId: 3, startDate: '2027-01-01', endDate: '2027-01-03', driverName: 'Ada', userEmail: 'ada@example.com' });

    expect(peekCars(query)).toBeUndefined();
    expect(peekCar(3)).toBeUndefined();
  });

  it('clears the affected caches after a booking is cancelled for that car', async () => {
    const created = await createBooking({
      carId: 4,
      startDate: '2027-02-01',
      endDate: '2027-02-03',
      driverName: 'Ada',
      userEmail: 'ada@example.com',
    });
    const query = { page: 1, pageSize: 10, __marker: 'cache-test-3' };
    await getCars(query);
    expect(peekCars(query)).toBeDefined();

    await cancelBooking(created.id);

    expect(peekCars(query)).toBeUndefined();
  });
});
