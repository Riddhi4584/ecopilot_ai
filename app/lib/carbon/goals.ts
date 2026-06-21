/**
 * Goals Carbon Intelligence
 *
 * For a given goal (reduce annual kg from current to target by deadline),
 * calculates: progress %, days remaining, weekly reduction needed,
 * estimated completion date, and achievement probability.
 */

export interface GoalInput {
  title: string;
  currentAnnualKg: number;    // user's current annual emissions
  targetAnnualKg: number;     // desired annual emissions
  baselineAnnualKg: number;   // emissions when goal was created (starting point)
  createdAt: Date;
  deadline: Date;
}

export interface GoalIntelligence {
  progressPercent: number;          // 0–100
  daysRemaining: number;
  weeklyReductionNeededKg: number;  // kg/week still needed
  estimatedCompletionDate: Date | null;
  achievementProbability: number;   // 0–100
  status: 'not-started' | 'on-track' | 'at-risk' | 'completed' | 'overdue';
  explanation: {
    formula: string;
    factor: string;
    factorSource: string;
    category: string;
    whyItMatters: string;
  };
}

const MS_PER_DAY = 1000 * 60 * 60 * 24;
const MS_PER_WEEK = MS_PER_DAY * 7;

/**
 * Calculate smart goal intelligence metrics.
 */
export function calculateGoalIntelligence(input: GoalInput): GoalIntelligence {
  const now = new Date();
  const daysRemaining = Math.max(
    0,
    Math.ceil((input.deadline.getTime() - now.getTime()) / MS_PER_DAY)
  );
  const daysElapsed = Math.max(
    0,
    Math.floor((now.getTime() - input.createdAt.getTime()) / MS_PER_DAY)
  );
  const totalDays = Math.max(
    1,
    Math.ceil((input.deadline.getTime() - input.createdAt.getTime()) / MS_PER_DAY)
  );

  // How much reduction has been achieved so far
  const totalReductionNeeded = input.baselineAnnualKg - input.targetAnnualKg;
  const reductionAchieved = input.baselineAnnualKg - input.currentAnnualKg;

  // Progress: how far along from baseline to target
  const progressPercent =
    totalReductionNeeded <= 0
      ? 100
      : parseFloat(
          Math.min(100, Math.max(0, (reductionAchieved / totalReductionNeeded) * 100)).toFixed(1)
        );

  // Weekly reduction still needed
  const remainingReductionKg = Math.max(0, input.currentAnnualKg - input.targetAnnualKg);
  const weeksRemaining = daysRemaining / 7;
  const weeklyReductionNeededKg =
    weeksRemaining > 0
      ? parseFloat((remainingReductionKg / weeksRemaining / 52).toFixed(2)) // annual kg → weekly
      : 0;

  // Estimated completion: linear extrapolation
  let estimatedCompletionDate: Date | null = null;
  if (reductionAchieved > 0 && daysElapsed > 0) {
    const rateKgPerDay = reductionAchieved / daysElapsed;
    const daysToComplete = remainingReductionKg / rateKgPerDay;
    if (daysToComplete > 0 && daysToComplete < 365 * 10) {
      estimatedCompletionDate = new Date(now.getTime() + daysToComplete * MS_PER_DAY);
    }
  }

  // Achievement probability: based on current pace vs required pace
  let achievementProbability = 50;
  if (progressPercent >= 100) {
    achievementProbability = 100;
  } else if (daysElapsed > 7 && totalDays > 0) {
    const expectedProgressAtNow = (daysElapsed / totalDays) * 100;
    const ratio = progressPercent / Math.max(1, expectedProgressAtNow);
    // ratio > 1 → ahead of schedule; < 1 → behind
    achievementProbability = parseFloat(Math.min(98, Math.max(5, ratio * 65)).toFixed(1));
  } else if (daysElapsed <= 7) {
    achievementProbability = 70; // neutral early on
  }

  // Status
  let status: GoalIntelligence['status'] = 'not-started';
  if (progressPercent >= 100) {
    status = 'completed';
  } else if (daysRemaining === 0) {
    status = progressPercent >= 100 ? 'completed' : 'overdue';
  } else if (achievementProbability >= 65) {
    status = 'on-track';
  } else if (achievementProbability >= 30) {
    status = 'at-risk';
  } else if (daysElapsed <= 3) {
    status = 'not-started';
  } else {
    status = 'at-risk';
  }

  return {
    progressPercent,
    daysRemaining,
    weeklyReductionNeededKg,
    estimatedCompletionDate,
    achievementProbability,
    status,
    explanation: {
      formula: [
        `Progress = (${input.baselineAnnualKg} − ${input.currentAnnualKg}) ÷ (${input.baselineAnnualKg} − ${input.targetAnnualKg}) × 100 = ${progressPercent}%`,
        `Weekly needed = ${remainingReductionKg.toFixed(0)} kg remaining ÷ ${weeksRemaining.toFixed(0)} weeks ÷ 52 = ${weeklyReductionNeededKg} kg/week`,
        `Achievement probability: pace-based model = ${achievementProbability}%`,
      ].join('\n'),
      factor: 'Linear pace extrapolation from actual vs. required reduction rate',
      factorSource: 'Internal EcoPilot model, derived from current reduction pace',
      category: 'Goal Progress Intelligence',
      whyItMatters:
        'Tracking pace-vs-target is more useful than just seeing a percentage. If you\'re 50% complete at 80% of the timeline, you need to accelerate.',
    },
  };
}
