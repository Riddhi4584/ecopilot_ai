/**
 * Executive Summary Generator
 *
 * Derives an instant sustainability status summary from
 * the user's latest data — no API call needed.
 */

import type { CarbonBreakdown } from '../carbon/total';
import type { ScoreResult } from '../carbon/score';
import type { BenchmarkComparison } from '../benchmarks/compare';

export type SummaryStatus = 'critical' | 'needs-attention' | 'on-track' | 'excellent';

export interface ExecutiveSummary {
  status: SummaryStatus;
  statusLabel: string;
  statusDescription: string;
  biggestSource: string;
  biggestSourcePercent: number;
  potentialAnnualReductionKg: number;
  estimatedAnnualSavingsINR: number;
  recommendedNextAction: string;
  scoreVsLastMonth: number;
  score: number;
  tier: string;
  generatedAt: Date;
}

/** INR savings estimate: ₹5 per kg CO₂ avoided (avg carbon credit + fuel savings proxy) */
const INR_PER_KG_CO2 = 5;

const STATUS_CONFIG: Record<SummaryStatus, { label: string; description: string }> = {
  excellent: {
    label: '🌿 Excellent',
    description: 'Your lifestyle is climate-compatible. Keep it up!',
  },
  'on-track': {
    label: '✅ On Track',
    description: 'You\'re doing better than average. A few tweaks could make you exceptional.',
  },
  'needs-attention': {
    label: '⚠️ Needs Attention',
    description: 'Your footprint is above the Indian average. There\'s clear room to improve.',
  },
  critical: {
    label: '🔴 Critical',
    description: 'Your emissions are significantly above benchmarks. Immediate action recommended.',
  },
};

/**
 * Generate an executive summary from the user's latest data.
 *
 * @param breakdown - Full carbon breakdown from calculateTotal()
 * @param score - Score result from calculateScore()
 * @param benchmark - Benchmark comparison from compareToBenchmarks()
 * @param scoreLastMonth - Score from last month (for delta)
 * @param lastAiAction - Top recommended action from last AI insight (optional)
 */
export function generateExecutiveSummary(
  breakdown: CarbonBreakdown,
  score: ScoreResult,
  benchmark: BenchmarkComparison,
  scoreLastMonth?: number,
  lastAiAction?: string
): ExecutiveSummary {
  // Determine status from score
  let status: SummaryStatus;
  if (score.score >= 75) status = 'excellent';
  else if (score.score >= 50) status = 'on-track';
  else if (score.score >= 30) status = 'needs-attention';
  else status = 'critical';

  const config = STATUS_CONFIG[status];

  // Biggest source from breakdown shares
  const categoryNames: Record<string, string> = {
    transport: 'Transport',
    electricity: 'Electricity',
    food: 'Food & Diet',
    shopping: 'Shopping',
    waste: 'Waste',
  };
  const topCatKey = breakdown.topCategory;
  const biggestSourcePercent = breakdown.shares[topCatKey];
  const biggestSource = `${categoryNames[topCatKey]} (${biggestSourcePercent}%)`;

  // Potential reduction: gap between user and eco-conscious benchmark
  const potentialAnnualReductionKg = Math.max(
    0,
    breakdown.totalAnnualKg - 800 // eco-conscious benchmark
  );

  const estimatedAnnualSavingsINR = Math.round(potentialAnnualReductionKg * INR_PER_KG_CO2);

  // Recommended next action
  let recommendedNextAction = lastAiAction ?? '';
  if (!recommendedNextAction && benchmark.improvementOpportunities.length > 0) {
    const top = benchmark.improvementOpportunities[0];
    recommendedNextAction = top.tip;
  }
  if (!recommendedNextAction) {
    recommendedNextAction = 'Run your first AI Coach analysis to get personalized recommendations.';
  }

  const scoreVsLastMonth =
    scoreLastMonth !== undefined
      ? parseFloat((score.score - scoreLastMonth).toFixed(1))
      : 0;

  return {
    status,
    statusLabel: config.label,
    statusDescription: config.description,
    biggestSource,
    biggestSourcePercent,
    potentialAnnualReductionKg: parseFloat(potentialAnnualReductionKg.toFixed(1)),
    estimatedAnnualSavingsINR,
    recommendedNextAction,
    scoreVsLastMonth,
    score: score.score,
    tier: score.tier,
    generatedAt: new Date(),
  };
}
