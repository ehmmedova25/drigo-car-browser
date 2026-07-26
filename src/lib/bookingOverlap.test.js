import { describe, expect, it } from 'vitest';
import { findOverlappingBooking, rangesOverlap } from './bookingOverlap';

describe('rangesOverlap', () => {
  it('is true when one range starts inside the other', () => {
    expect(rangesOverlap('2026-07-20', '2026-07-24', '2026-07-22', '2026-07-26')).toBe(true);
  });

  it('is true when ranges share only the boundary day', () => {
    expect(rangesOverlap('2026-07-20', '2026-07-24', '2026-07-24', '2026-07-28')).toBe(true);
  });

  it('is false when ranges do not touch', () => {
    expect(rangesOverlap('2026-07-20', '2026-07-24', '2026-07-25', '2026-07-28')).toBe(false);
  });

  it('is true when one range fully contains the other', () => {
    expect(rangesOverlap('2026-07-01', '2026-07-31', '2026-07-10', '2026-07-12')).toBe(true);
  });
});

describe('findOverlappingBooking', () => {
  const bookings = [
    { id: 'b1', carId: 1, startDate: '2026-07-20', endDate: '2026-07-24' },
    { id: 'b2', carId: 5, startDate: '2026-07-18', endDate: '2026-07-28' },
  ];

  it('finds a conflict for the same car with overlapping dates', () => {
    const conflict = findOverlappingBooking(bookings, 1, '2026-07-22', '2026-07-26');
    expect(conflict?.id).toBe('b1');
  });

  it('ignores other cars', () => {
    expect(findOverlappingBooking(bookings, 1, '2026-07-18', '2026-07-28')).not.toBeNull();
    expect(findOverlappingBooking(bookings, 2, '2026-07-18', '2026-07-28')).toBeNull();
  });

  it('excludes a given booking id, e.g. when editing that booking itself', () => {
    const conflict = findOverlappingBooking(bookings, 1, '2026-07-20', '2026-07-24', { excludeId: 'b1' });
    expect(conflict).toBeNull();
  });
});
