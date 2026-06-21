import { describe, it, expect } from 'vitest';
import { calculateGoalIntelligence } from './goals';

const yesterday = new Date(Date.now() - 86400000);
const oneMonthAgo = new Date(Date.now() - 30 * 86400000);
const inThreeMonths = new Date(Date.now() + 90 * 86400000);
const yesterday2 = new Date(Date.now() - 2 * 86400000);

describe('Goal Intelligence Engine', () => {
  it('reports 100% progress when target is reached', () => {
    const result = calculateGoalIntelligence({
      title: 'Reduce transport',
      currentAnnualKg: 800,
      targetAnnualKg: 800,
      baselineAnnualKg: 1800,
      createdAt: oneMonthAgo,
      deadline: inThreeMonths,
    });
    expect(result.progressPercent).toBe(100);
    expect(result.status).toBe('completed');
  });

  it('reports 0% progress when no reduction made', () => {
    const result = calculateGoalIntelligence({
      title: 'Reduce transport',
      currentAnnualKg: 1800,
      targetAnnualKg: 800,
      baselineAnnualKg: 1800,
      createdAt: oneMonthAgo,
      deadline: inThreeMonths,
    });
    expect(result.progressPercent).toBe(0);
  });

  it('calculates 50% progress correctly', () => {
    const result = calculateGoalIntelligence({
      title: 'Test',
      currentAnnualKg: 1300, // halfway between 1800 and 800
      targetAnnualKg: 800,
      baselineAnnualKg: 1800,
      createdAt: oneMonthAgo,
      deadline: inThreeMonths,
    });
    expect(result.progressPercent).toBeCloseTo(50, 0);
  });

  it('reports overdue status when past deadline without completion', () => {
    const result = calculateGoalIntelligence({
      title: 'Past goal',
      currentAnnualKg: 1500,
      targetAnnualKg: 800,
      baselineAnnualKg: 1800,
      createdAt: new Date(Date.now() - 120 * 86400000),
      deadline: yesterday2,
    });
    expect(result.daysRemaining).toBe(0);
    expect(result.status).toBe('overdue');
  });

  it('weeklyReductionNeeded is positive when behind', () => {
    const result = calculateGoalIntelligence({
      title: 'Test',
      currentAnnualKg: 1600,
      targetAnnualKg: 800,
      baselineAnnualKg: 1800,
      createdAt: oneMonthAgo,
      deadline: inThreeMonths,
    });
    expect(result.weeklyReductionNeededKg).toBeGreaterThan(0);
  });

  it('achievement probability is between 0 and 100', () => {
    const result = calculateGoalIntelligence({
      title: 'Test',
      currentAnnualKg: 1400,
      targetAnnualKg: 800,
      baselineAnnualKg: 1800,
      createdAt: oneMonthAgo,
      deadline: inThreeMonths,
    });
    expect(result.achievementProbability).toBeGreaterThanOrEqual(0);
    expect(result.achievementProbability).toBeLessThanOrEqual(100);
  });

  it('estimated completion date is in the future when on track', () => {
    const result = calculateGoalIntelligence({
      title: 'On track',
      currentAnnualKg: 1300,
      targetAnnualKg: 800,
      baselineAnnualKg: 1800,
      createdAt: oneMonthAgo,
      deadline: inThreeMonths,
    });
    if (result.estimatedCompletionDate) {
      expect(result.estimatedCompletionDate.getTime()).toBeGreaterThan(Date.now());
    }
  });

  it('returns valid explanation fields', () => {
    const result = calculateGoalIntelligence({
      title: 'Test',
      currentAnnualKg: 1400,
      targetAnnualKg: 800,
      baselineAnnualKg: 1800,
      createdAt: oneMonthAgo,
      deadline: inThreeMonths,
    });
    expect(result.explanation.formula).toBeTruthy();
    expect(result.explanation.category).toBe('Goal Progress Intelligence');
  });
});
