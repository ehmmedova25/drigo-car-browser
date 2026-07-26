import { describe, expect, it } from 'vitest';
import { addDays, daysBetween, isBeforeDay } from './dateUtils';

describe('dateUtils', () => {
  it('addDays crosses month/year boundaries correctly', () => {
    expect(addDays('2026-07-30', 3)).toBe('2026-08-02');
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
  });

  it('daysBetween counts nights between two dates', () => {
    expect(daysBetween('2026-07-20', '2026-07-24')).toBe(4);
    expect(daysBetween('2026-07-20', '2026-07-20')).toBe(0);
  });

  it('isBeforeDay compares chronologically, not lexicographically by accident', () => {
    expect(isBeforeDay('2026-07-09', '2026-07-10')).toBe(true);
    expect(isBeforeDay('2026-12-31', '2027-01-01')).toBe(true);
    expect(isBeforeDay('2026-07-10', '2026-07-10')).toBe(false);
  });
});
