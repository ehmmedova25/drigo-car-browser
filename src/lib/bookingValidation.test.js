import { describe, expect, it } from 'vitest';
import { validateDateRange, validateDriver } from './bookingValidation';

describe('validateDateRange', () => {
  it('requires both dates', () => {
    const errors = validateDateRange({ startDate: '', endDate: '', carId: 1, existingBookings: [] });
    expect(errors.startDate).toBeTruthy();
    expect(errors.endDate).toBeTruthy();
  });

  it('rejects an end date before the start date', () => {
    const errors = validateDateRange({ startDate: '2026-08-10', endDate: '2026-08-05', carId: 1, existingBookings: [] });
    expect(errors.endDate).toMatch(/after the start date/);
  });

  it('rejects a rental shorter than the minimum', () => {
    const errors = validateDateRange({ startDate: '2026-08-10', endDate: '2026-08-11', carId: 1, existingBookings: [] });
    expect(errors.endDate).toMatch(/Minimum rental/);
  });

  it('rejects a range that overlaps an existing booking for that car', () => {
    const existingBookings = [{ id: 'b1', carId: 1, startDate: '2026-08-10', endDate: '2026-08-15' }];
    const errors = validateDateRange({ startDate: '2026-08-12', endDate: '2026-08-14', carId: 1, existingBookings });
    expect(errors.range).toMatch(/overlap/);
  });

  it('accepts a valid, open, long-enough range', () => {
    const errors = validateDateRange({ startDate: '2026-09-01', endDate: '2026-09-05', carId: 1, existingBookings: [] });
    expect(errors).toEqual({});
  });
});

describe('validateDriver', () => {
  it('requires a name and a well-formed email', () => {
    expect(validateDriver({ name: '', email: '' })).toEqual({
      name: 'Name is required.',
      email: 'Email is required.',
    });
    expect(validateDriver({ name: 'Ada', email: 'not-an-email' }).email).toMatch(/valid email/);
  });

  it('accepts valid driver details', () => {
    expect(validateDriver({ name: 'Ada Lovelace', email: 'ada@example.com' })).toEqual({});
  });
});
