import { describe, it, expect } from 'vitest';
import { calculateFood, DIET_FACTORS } from './food';

describe('Food Emissions Calculator', () => {
  it('vegan diet has lowest monthly emissions', () => {
    const vegan = calculateFood({ dietType: 'vegan' });
    const heavyMeat = calculateFood({ dietType: 'heavy-meat' });
    expect(vegan.monthlyKg).toBeLessThan(heavyMeat.monthlyKg);
  });

  it('vegetarian correctly uses 1.7 kg CO₂/day factor', () => {
    const result = calculateFood({ dietType: 'vegetarian' });
    // 1.7 × 30.44 = 51.748
    expect(result.monthlyKg).toBeCloseTo(51.75, 1);
  });

  it('food waste increases emissions proportionally', () => {
    const noWaste = calculateFood({ dietType: 'mixed', foodWastePercent: 0 });
    const highWaste = calculateFood({ dietType: 'mixed', foodWastePercent: 30 });
    expect(highWaste.monthlyKg).toBeGreaterThan(noWaste.monthlyKg);
    expect(highWaste.monthlyKg / noWaste.monthlyKg).toBeCloseTo(1.3, 2);
  });

  it('annual is exactly 12x monthly', () => {
    const result = calculateFood({ dietType: 'non-veg' });
    expect(result.annualKg).toBeCloseTo(result.monthlyKg * 12, 1);
  });

  it('all diet types have positive daily factors', () => {
    Object.values(DIET_FACTORS).forEach(d => {
      expect(d.kgCO2PerDay).toBeGreaterThan(0);
    });
  });

  it('returns valid explanation', () => {
    const result = calculateFood({ dietType: 'mixed' });
    expect(result.explanation.formula).toContain('30.44 days/month');
    expect(result.explanation.category).toContain('Food');
    expect(result.explanation.factorSource).toContain('Poore');
  });
});
