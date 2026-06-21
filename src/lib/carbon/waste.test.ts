import { describe, it, expect } from 'vitest';
import { calculateWaste } from './waste';

describe('Waste Emissions Calculator', () => {
  it('calculates combined plastic + landfill emissions', () => {
    const result = calculateWaste({
      weeklyPlasticKg: 1,
      weeklyLandfillKg: 2,
      recyclingPercent: 0,
    });
    // plastic: 1 × 4.33 × 6.0 = 25.98
    // landfill: 2 × 4.33 × 0.7 = 6.062
    // total ≈ 32.04
    expect(result.monthlyKg).toBeCloseTo(32.04, 0);
  });

  it('recycling reduces landfill emissions by 30% factor', () => {
    const noRecycling = calculateWaste({ weeklyPlasticKg: 0, weeklyLandfillKg: 5, recyclingPercent: 0 });
    const fullRecycling = calculateWaste({ weeklyPlasticKg: 0, weeklyLandfillKg: 5, recyclingPercent: 100 });
    // 100% recycling × 0.3 reduction factor = 30% less
    expect(fullRecycling.monthlyKg).toBeLessThan(noRecycling.monthlyKg);
    expect(fullRecycling.monthlyKg / noRecycling.monthlyKg).toBeCloseTo(0.70, 2);
  });

  it('zero waste returns zero emissions', () => {
    const result = calculateWaste({ weeklyPlasticKg: 0, weeklyLandfillKg: 0, recyclingPercent: 0 });
    expect(result.monthlyKg).toBe(0);
  });

  it('plastic emissions use 6.0 factor', () => {
    const result = calculateWaste({ weeklyPlasticKg: 1, weeklyLandfillKg: 0, recyclingPercent: 0 });
    // 1 × 4.33 × 6.0 = 25.98
    expect(result.monthlyKg).toBeCloseTo(25.98, 1);
  });

  it('returns valid explanation with CPCB source', () => {
    const result = calculateWaste({ weeklyPlasticKg: 1, weeklyLandfillKg: 2, recyclingPercent: 20 });
    expect(result.explanation.factorSource).toContain('CPCB');
    expect(result.explanation.formula).toContain('Plastic:');
    expect(result.explanation.formula).toContain('Landfill:');
  });
});
