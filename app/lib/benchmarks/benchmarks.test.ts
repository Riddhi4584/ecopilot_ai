import { describe, it, expect } from 'vitest';
import { compareToBenchmarks } from './compare';
import type { CarbonBreakdown } from '../carbon/total';

const mockBreakdown: CarbonBreakdown = {
  transport: {
    monthlyKg: 74,
    annualKg: 888,
    explanation: { formula: '', factor: '', factorSource: '', category: '', whyItMatters: '' },
  },
  electricity: {
    monthlyKg: 41,
    annualKg: 492,
    explanation: { formula: '', factor: '', factorSource: '', category: '', whyItMatters: '' },
  },
  food: {
    monthlyKg: 100.5,
    annualKg: 1206,
    explanation: { formula: '', factor: '', factorSource: '', category: '', whyItMatters: '' },
  },
  shopping: {
    monthlyKg: 10,
    annualKg: 120,
    breakdown: {},
    explanation: { formula: '', factor: '', factorSource: '', category: '', whyItMatters: '' },
  },
  waste: {
    monthlyKg: 5,
    annualKg: 60,
    explanation: { formula: '', factor: '', factorSource: '', category: '', whyItMatters: '' },
  },
  totalMonthlyKg: 230.5,
  totalAnnualKg: 2766,
  shares: { transport: 32.1, electricity: 17.8, food: 43.6, shopping: 4.3, waste: 2.2 },
  topCategory: 'food',
};

describe('Benchmark Comparison Engine', () => {
  it('identifies user as worse than eco-conscious for high emissions', () => {
    const result = compareToBenchmarks(2766, mockBreakdown);
    expect(result.vsEcoConscious.betterOrWorse).toBe('worse');
    expect(result.vsEcoConscious.diffKg).toBeGreaterThan(0);
  });

  it('identifies user as better than global average', () => {
    const result = compareToBenchmarks(2766, mockBreakdown);
    expect(result.vsGlobal.betterOrWorse).toBe('better');
    expect(result.vsGlobal.diffKg).toBeLessThan(0);
  });

  it('returns 3 improvement opportunities when user exceeds eco-conscious in multiple categories', () => {
    const result = compareToBenchmarks(2766, mockBreakdown);
    expect(result.improvementOpportunities.length).toBeLessThanOrEqual(3);
    expect(result.improvementOpportunities.length).toBeGreaterThan(0);
  });

  it('improvement opportunities are sorted by saving (descending)', () => {
    const result = compareToBenchmarks(2766, mockBreakdown);
    for (let i = 1; i < result.improvementOpportunities.length; i++) {
      expect(result.improvementOpportunities[i].potentialSavingKg).toBeLessThanOrEqual(
        result.improvementOpportunities[i - 1].potentialSavingKg
      );
    }
  });

  it('diff percentages are calculated correctly', () => {
    const result = compareToBenchmarks(1800, mockBreakdown);
    // 1800 vs average Indian 1800 = 0%
    expect(result.vsAverageIndian.diffPercent).toBeCloseTo(0, 1);
    expect(result.vsAverageIndian.betterOrWorse).toBe('equal');
  });

  it('all 5 benchmark comparisons are returned', () => {
    const result = compareToBenchmarks(1800, mockBreakdown);
    expect(result.vsAverageIndian).toBeDefined();
    expect(result.vsEcoConscious).toBeDefined();
    expect(result.vsRegional).toBeDefined();
    expect(result.vsGlobal).toBeDefined();
    expect(result.vsParisTarget).toBeDefined();
  });

  it('all improvement opportunities have non-empty tips', () => {
    const result = compareToBenchmarks(2766, mockBreakdown);
    result.improvementOpportunities.forEach(op => {
      expect(op.tip.length).toBeGreaterThan(0);
    });
  });
});
