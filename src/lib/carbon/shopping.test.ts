import { describe, it, expect } from 'vitest';
import { calculateShopping } from './shopping';

describe('Shopping Emissions Calculator', () => {
  it('returns zero for empty input', () => {
    const result = calculateShopping({});
    expect(result.monthlyKg).toBe(0);
    expect(result.annualKg).toBe(0);
  });

  it('calculates single electronics purchase correctly', () => {
    const result = calculateShopping({ electronics: 1 });
    // annual = 1 × 60 = 60; monthly = 5
    expect(result.annualKg).toBeCloseTo(60, 1);
    expect(result.monthlyKg).toBeCloseTo(5, 1);
  });

  it('calculates multiple categories additively', () => {
    const result = calculateShopping({ electronics: 1, clothing: 5 });
    // 60 + 5 × 10 = 110 annual
    expect(result.annualKg).toBeCloseTo(110, 1);
  });

  it('luxury items have highest per-item factor', () => {
    const luxury = calculateShopping({ luxury: 1 });
    const electronics = calculateShopping({ electronics: 1 });
    expect(luxury.annualKg).toBeGreaterThan(electronics.annualKg);
  });

  it('monthly is annual / 12', () => {
    const result = calculateShopping({ clothing: 12, online_order: 20 });
    expect(result.monthlyKg).toBeCloseTo(result.annualKg / 12, 5);
  });

  it('returns valid breakdown per category', () => {
    const result = calculateShopping({ electronics: 2, clothing: 3 });
    expect(result.breakdown['electronics']).toBeCloseTo(120, 1);
    expect(result.breakdown['clothing']).toBeCloseTo(30, 1);
  });

  it('returns valid explanation with correct formula', () => {
    const result = calculateShopping({ electronics: 1, clothing: 2 });
    expect(result.explanation.formula).toContain('÷ 12');
    expect(result.explanation.category).toContain('Shopping');
  });
});
