import { describe, it, expect } from 'vitest';
import { calculateScore, TIER_THRESHOLDS, SCORE_WEIGHTS } from './score';

const BASE_INPUT = {
  transportAnnualKg: 0,
  electricityAnnualKg: 0,
  foodAnnualKg: 0,
  shoppingAnnualKg: 0,
  wasteAnnualKg: 0,
};

describe('Sustainability Score Engine', () => {
  it('returns score of 100 for zero emissions', () => {
    const result = calculateScore(BASE_INPUT);
    expect(result.score).toBe(100);
    expect(result.tier).toBe('Platinum');
  });

  it('returns score > 0 for any positive emissions below reference', () => {
    const result = calculateScore({
      ...BASE_INPUT,
      transportAnnualKg: 500,
    });
    expect(result.score).toBeGreaterThan(0);
    expect(result.score).toBeLessThanOrEqual(100);
  });

  it('Bronze tier for very high emissions', () => {
    const result = calculateScore({
      transportAnnualKg: 2200,
      electricityAnnualKg: 1200,
      foodAnnualKg: 2500,
      shoppingAnnualKg: 600,
      wasteAnnualKg: 200,
    });
    expect(result.score).toBeCloseTo(0, 0);
    expect(result.tier).toBe('Bronze');
  });

  it('Platinum tier for excellent lifestyle', () => {
    const result = calculateScore({
      transportAnnualKg: 200,
      electricityAnnualKg: 100,
      foodAnnualKg: 400,
      shoppingAnnualKg: 50,
      wasteAnnualKg: 30,
    });
    expect(result.score).toBeGreaterThanOrEqual(80);
    expect(result.tier).toBe('Platinum');
  });

  it('Gold tier for good but not platinum', () => {
    // Mid-range inputs
    const result = calculateScore({
      transportAnnualKg: 700,
      electricityAnnualKg: 350,
      foodAnnualKg: 800,
      shoppingAnnualKg: 200,
      wasteAnnualKg: 80,
    });
    expect(result.score).toBeGreaterThanOrEqual(60);
    expect(result.score).toBeLessThan(80);
    expect(result.tier).toBe('Gold');
  });

  it('Silver tier threshold boundary', () => {
    // Score around 40-59
    const result = calculateScore({
      transportAnnualKg: 1200,
      electricityAnnualKg: 700,
      foodAnnualKg: 1500,
      shoppingAnnualKg: 350,
      wasteAnnualKg: 110,
    });
    expect(result.score).toBeGreaterThanOrEqual(40);
    expect(result.score).toBeLessThan(60);
    expect(result.tier).toBe('Silver');
  });

  it('score weights sum to 1.0', () => {
    const sum = Object.values(SCORE_WEIGHTS).reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(1.0, 10);
  });

  it('tier thresholds are in ascending order', () => {
    for (let i = 1; i < TIER_THRESHOLDS.length; i++) {
      expect(TIER_THRESHOLDS[i].min).toBeGreaterThan(TIER_THRESHOLDS[i - 1].min);
    }
  });

  it('returns valid explanation', () => {
    const result = calculateScore({ ...BASE_INPUT, transportAnnualKg: 1000 });
    expect(result.explanation.formula).toContain('Score =');
    expect(result.explanation.category).toBe('Sustainability Score');
  });

  it('all category scores are between 0 and 100', () => {
    const result = calculateScore({
      transportAnnualKg: 1000,
      electricityAnnualKg: 500,
      foodAnnualKg: 1200,
      shoppingAnnualKg: 300,
      wasteAnnualKg: 100,
    });
    for (const [, val] of Object.entries(result.categoryScores)) {
      expect(val).toBeGreaterThanOrEqual(0);
      expect(val).toBeLessThanOrEqual(100);
    }
  });
});
