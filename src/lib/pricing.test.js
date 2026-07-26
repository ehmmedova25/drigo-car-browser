import { describe, expect, it } from 'vitest';
import { SERVICE_FEE, calculatePrice } from './pricing';

describe('calculatePrice', () => {
  it('multiplies nights by the daily rate and adds the flat service fee', () => {
    const price = calculatePrice('2026-08-01', '2026-08-04', 50);
    expect(price.nights).toBe(3);
    expect(price.subtotal).toBe(150);
    expect(price.serviceFee).toBe(SERVICE_FEE);
    expect(price.total).toBe(150 + SERVICE_FEE);
  });

  it('scales with a different daily rate', () => {
    const price = calculatePrice('2026-08-01', '2026-08-02', 130);
    expect(price.nights).toBe(1);
    expect(price.total).toBe(130 + SERVICE_FEE);
  });
});
