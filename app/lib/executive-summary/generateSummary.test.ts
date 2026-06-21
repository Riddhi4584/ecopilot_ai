import { describe, it, expect } from 'vitest';
import { generateExecutiveSummary } from './generateSummary';
import type { CarbonBreakdown } from '../carbon/total';
import type { ScoreResult } from '../carbon/score';
import type { BenchmarkComparison } from '../benchmarks/compare';

const makeBreakdown = (annualKg: number): CarbonBreakdown => ({
  transport: { monthlyKg: annualKg * 0.3 / 12, annualKg: annualKg * 0.3, explanation: { formula: '', factor: '', factorSource: '', category: '', whyItMatters: '' } },
  electricity: { monthlyKg: annualKg * 0.2 / 12, annualKg: annualKg * 0.2, explanation: { formula: '', factor: '', factorSource: '', category: '', whyItMatters: '' } },
  food: { monthlyKg: annualKg * 0.35 / 12, annualKg: annualKg * 0.35, explanation: { formula: '', factor: '', factorSource: '', category: '', whyItMatters: '' } },
  shopping: { monthlyKg: annualKg * 0.1 / 12, annualKg: annualKg * 0.1, breakdown: {}, explanation: { formula: '', factor: '', factorSource: '', category: '', whyItMatters: '' } },
  waste: { monthlyKg: annualKg * 0.05 / 12, annualKg: annualKg * 0.05, explanation: { formula: '', factor: '', factorSource: '', category: '', whyItMatters: '' } },
  totalMonthlyKg: annualKg / 12,
  totalAnnualKg: annualKg,
  shares: { transport: 30, electricity: 20, food: 35, shopping: 10, waste: 5 },
  topCategory: 'food',
});

const makeScore = (score: number): ScoreResult => ({
  score,
  tier: score >= 80 ? 'Platinum' : score >= 60 ? 'Gold' : score >= 40 ? 'Silver' : 'Bronze',
  tierColor: '#000',
  categoryScores: { transport: score, electricity: score, food: score, shopping: score, waste: score },
  explanation: { formula: '', factor: '', factorSource: '', category: '', whyItMatters: '' },
});

const mockBenchmark: BenchmarkComparison = {
  vsAverageIndian: { key: 'averageIndian', label: 'Average Indian', diffKg: 200, diffPercent: 11, betterOrWorse: 'worse', userAnnualKg: 2000, benchmarkAnnualKg: 1800 },
  vsEcoConscious: { key: 'ecoConscious', label: 'Eco-Conscious', diffKg: 1200, diffPercent: 150, betterOrWorse: 'worse', userAnnualKg: 2000, benchmarkAnnualKg: 800 },
  vsRegional: { key: 'regionalAverage', label: 'Urban Average', diffKg: -200, diffPercent: -9, betterOrWorse: 'better', userAnnualKg: 2000, benchmarkAnnualKg: 2200 },
  vsGlobal: { key: 'globalAverage', label: 'Global', diffKg: -2700, diffPercent: -57.4, betterOrWorse: 'better', userAnnualKg: 2000, benchmarkAnnualKg: 4700 },
  vsParisTarget: { key: 'parisTarget', label: 'Paris Target', diffKg: 1000, diffPercent: 100, betterOrWorse: 'worse', userAnnualKg: 2000, benchmarkAnnualKg: 1000 },
  improvementOpportunities: [
    { category: 'food', label: 'Food & Diet', currentKg: 700, benchmarkKg: 310, potentialSavingKg: 390, potentialSavingPercent: 55.7, tip: 'Reduce red meat by 2 days/week.' },
  ],
};

describe('Executive Summary Generator', () => {
  it('returns "excellent" status for high score', () => {
    const result = generateExecutiveSummary(
      makeBreakdown(700),
      makeScore(82),
      mockBenchmark
    );
    expect(result.status).toBe('excellent');
  });

  it('returns "critical" status for low score', () => {
    const result = generateExecutiveSummary(
      makeBreakdown(4000),
      makeScore(15),
      mockBenchmark
    );
    expect(result.status).toBe('critical');
  });

  it('returns "on-track" for mid-range score', () => {
    const result = generateExecutiveSummary(
      makeBreakdown(1500),
      makeScore(62),
      mockBenchmark
    );
    expect(result.status).toBe('on-track');
  });

  it('returns "needs-attention" for lower mid-range', () => {
    const result = generateExecutiveSummary(
      makeBreakdown(2000),
      makeScore(42),
      mockBenchmark
    );
    expect(result.status).toBe('needs-attention');
  });

  it('biggest source reflects top category', () => {
    const result = generateExecutiveSummary(makeBreakdown(1800), makeScore(55), mockBenchmark);
    expect(result.biggestSource).toContain('Food');
  });

  it('potential reduction is non-negative', () => {
    const result = generateExecutiveSummary(makeBreakdown(700), makeScore(82), mockBenchmark);
    expect(result.potentialAnnualReductionKg).toBeGreaterThanOrEqual(0);
  });

  it('uses AI action when provided', () => {
    const result = generateExecutiveSummary(
      makeBreakdown(2000), makeScore(40), mockBenchmark, 38, 'Switch to EV.'
    );
    expect(result.recommendedNextAction).toBe('Switch to EV.');
  });

  it('falls back to benchmark tip when no AI action', () => {
    const result = generateExecutiveSummary(makeBreakdown(2000), makeScore(40), mockBenchmark);
    expect(result.recommendedNextAction).toBeTruthy();
    expect(result.recommendedNextAction.length).toBeGreaterThan(5);
  });

  it('calculates score delta correctly', () => {
    const result = generateExecutiveSummary(makeBreakdown(1500), makeScore(65), mockBenchmark, 60);
    expect(result.scoreVsLastMonth).toBeCloseTo(5, 1);
  });

  it('generatedAt is a recent Date', () => {
    const before = Date.now();
    const result = generateExecutiveSummary(makeBreakdown(1500), makeScore(50), mockBenchmark);
    expect(result.generatedAt.getTime()).toBeGreaterThanOrEqual(before);
  });
});
