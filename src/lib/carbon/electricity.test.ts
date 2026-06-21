import { describe, it, expect } from 'vitest';
import { calculateElectricity } from './electricity';

describe('Electricity Emissions Calculator', () => {
  it('calculates India grid monthly emissions', () => {
    const result = calculateElectricity({ monthlyKwh: 200 });
    // 200 × 0.82 = 164
    expect(result.monthlyKg).toBeCloseTo(164, 1);
  });

  it('renewable source has much lower factor', () => {
    const grid = calculateElectricity({ monthlyKwh: 200, source: 'grid' });
    const renew = calculateElectricity({ monthlyKwh: 200, source: 'renewable' });
    expect(renew.monthlyKg).toBeLessThan(grid.monthlyKg);
    // 200 × 0.04 = 8
    expect(renew.monthlyKg).toBeCloseTo(8, 1);
  });

  it('annual is 12x monthly', () => {
    const result = calculateElectricity({ monthlyKwh: 150 });
    expect(result.annualKg).toBeCloseTo(result.monthlyKg * 12, 1);
  });

  it('zero usage returns zero emissions', () => {
    const result = calculateElectricity({ monthlyKwh: 0 });
    expect(result.monthlyKg).toBe(0);
  });

  it('defaults to grid when source is not specified', () => {
    const defaultResult = calculateElectricity({ monthlyKwh: 100 });
    const gridResult = calculateElectricity({ monthlyKwh: 100, source: 'grid' });
    expect(defaultResult.monthlyKg).toEqual(gridResult.monthlyKg);
  });

  it('returns valid explanation with CEA source', () => {
    const result = calculateElectricity({ monthlyKwh: 100 });
    expect(result.explanation.formula).toContain('100 kWh/month');
    expect(result.explanation.factorSource).toContain('CEA');
  });
});
