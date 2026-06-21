import { describe, it, expect } from 'vitest';
import { calculateTransport, TRANSPORT_FACTORS } from './transport';

describe('Transport Emissions Calculator', () => {
  it('calculates petrol car monthly emissions correctly', () => {
    const result = calculateTransport({ mode: 'petrol', weeklyKm: 100 });
    // 100 × 0.171 × 4.33 = 74.04
    expect(result.monthlyKg).toBeCloseTo(74.04, 1);
    expect(result.annualKg).toBeCloseTo(888.5, 0);
  });

  it('calculates EV emissions (lower than petrol)', () => {
    const result = calculateTransport({ mode: 'ev', weeklyKm: 100 });
    const petrol = calculateTransport({ mode: 'petrol', weeklyKm: 100 });
    expect(result.monthlyKg).toBeLessThan(petrol.monthlyKg);
    expect(result.monthlyKg).toBeCloseTo(25.98, 1);
  });

  it('returns zero for no vehicle', () => {
    const result = calculateTransport({ mode: 'none', weeklyKm: 0 });
    expect(result.monthlyKg).toBe(0);
    expect(result.annualKg).toBe(0);
  });

  it('metro has lower emissions than bus', () => {
    const metro = calculateTransport({ mode: 'metro', weeklyKm: 50 });
    const bus = calculateTransport({ mode: 'bus', weeklyKm: 50 });
    expect(metro.monthlyKg).toBeLessThan(bus.monthlyKg);
  });

  it('diesel factor is close to petrol but slightly lower', () => {
    const diesel = calculateTransport({ mode: 'diesel', weeklyKm: 100 });
    const petrol = calculateTransport({ mode: 'petrol', weeklyKm: 100 });
    // 0.168 vs 0.171
    expect(diesel.monthlyKg).toBeLessThan(petrol.monthlyKg);
    expect(Math.abs(diesel.monthlyKg - petrol.monthlyKg)).toBeLessThan(2);
  });

  it('returns valid explanation fields', () => {
    const result = calculateTransport({ mode: 'petrol', weeklyKm: 200 });
    expect(result.explanation.formula).toContain('200 km/week');
    expect(result.explanation.factor).toContain('0.171');
    expect(result.explanation.factorSource).toBeTruthy();
    expect(result.explanation.category).toContain('Transport');
    expect(result.explanation.whyItMatters).toBeTruthy();
  });

  it('all transport factors have positive kgCO2PerKm (except none)', () => {
    const modes = Object.entries(TRANSPORT_FACTORS).filter(([k]) => k !== 'none');
    modes.forEach(([, factor]) => {
      expect(factor.kgCO2PerKm).toBeGreaterThan(0);
    });
  });
});
