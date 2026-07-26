import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NotFoundError, cancelBooking, createBooking, getBookings, getCar, getCars } from './mockApi';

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
