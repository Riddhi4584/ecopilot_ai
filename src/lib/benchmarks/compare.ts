/**
 * Benchmark Comparison Engine
 *
 * Compares a user's carbon breakdown against reference benchmarks
 * and identifies improvement opportunities.
 */

import { BENCHMARKS, type BenchmarkKey } from './data';
import type { CarbonBreakdown } from '../carbon/total';

export interface BenchmarkDiff {
  key: BenchmarkKey;
  label: string;
  diffKg: number;       // positive = user is worse; negative = user is better
  diffPercent: number;  // positive = worse; negative = better
  betterOrWorse: 'better' | 'worse' | 'equal';
  userAnnualKg: number;
  benchmarkAnnualKg: number;
}

export interface ImprovementOpportunity {
  category: string;
  label: string;
  currentKg: number;
  benchmarkKg: number;
  potentialSavingKg: number;
  potentialSavingPercent: number;
  tip: string;
}

export interface BenchmarkComparison {
  vsAverageIndian: BenchmarkDiff;
  vsEcoConscious: BenchmarkDiff;
  vsRegional: BenchmarkDiff;
  vsGlobal: BenchmarkDiff;
  vsParisTarget: BenchmarkDiff;
  improvementOpportunities: ImprovementOpportunity[];
}

const CATEGORY_TIPS: Record<string, string> = {
  transport: 'Switch to public transit, carpool, or an EV for your daily commute.',
  electricity: 'Install a smart meter, switch to LED bulbs, and consider rooftop solar.',
  food: 'Reduce red meat consumption by 2 days/week to cut food emissions by ~30%.',
  shopping: 'Buy second-hand, repair instead of replace, and delay non-essential purchases.',
  waste: 'Start composting food waste and segregate recyclables at source.',
};

function computeDiff(userAnnualKg: number, benchmarkKey: BenchmarkKey): BenchmarkDiff {
  const benchmark = BENCHMARKS[benchmarkKey];
  const diffKg = userAnnualKg - benchmark.annualKg;
  const diffPercent = parseFloat(((diffKg / benchmark.annualKg) * 100).toFixed(1));

  return {
    key: benchmarkKey,
    label: benchmark.label,
    diffKg: parseFloat(diffKg.toFixed(2)),
    diffPercent,
    betterOrWorse: diffKg < -5 ? 'better' : diffKg > 5 ? 'worse' : 'equal',
    userAnnualKg: parseFloat(userAnnualKg.toFixed(2)),
    benchmarkAnnualKg: benchmark.annualKg,
  };
}

/**
 * Compare the user's annual emissions to all reference benchmarks.
 */
export function compareToBenchmarks(
  userAnnualKg: number,
  breakdown: CarbonBreakdown
): BenchmarkComparison {
  const vsAverageIndian = computeDiff(userAnnualKg, 'averageIndian');
  const vsEcoConscious = computeDiff(userAnnualKg, 'ecoConscious');
  const vsRegional = computeDiff(userAnnualKg, 'regionalAverage');
  const vsGlobal = computeDiff(userAnnualKg, 'globalAverage');
  const vsParisTarget = computeDiff(userAnnualKg, 'parisTarget');

  // Find top 3 improvement opportunities (categories where user is worst vs eco-conscious benchmark)
  const ecoRef = BENCHMARKS.ecoConscious.categories;
  const userCategories = {
    transport: breakdown.transport.annualKg,
    electricity: breakdown.electricity.annualKg,
    food: breakdown.food.annualKg,
    shopping: breakdown.shopping.annualKg,
    waste: breakdown.waste.annualKg,
  };

  const categoryLabels: Record<string, string> = {
    transport: 'Transport',
    electricity: 'Electricity',
    food: 'Food & Diet',
    shopping: 'Shopping',
    waste: 'Waste',
  };

  const opportunities: ImprovementOpportunity[] = Object.entries(userCategories)
    .map(([cat, userKg]) => {
      const refKg = ecoRef[cat as keyof typeof ecoRef];
      const saving = Math.max(0, userKg - refKg);
      return {
        category: cat,
        label: categoryLabels[cat],
        currentKg: parseFloat(userKg.toFixed(2)),
        benchmarkKg: refKg,
        potentialSavingKg: parseFloat(saving.toFixed(2)),
        potentialSavingPercent:
          userKg > 0 ? parseFloat(((saving / userKg) * 100).toFixed(1)) : 0,
        tip: CATEGORY_TIPS[cat] ?? '',
      };
    })
    .filter(o => o.potentialSavingKg > 0)
    .sort((a, b) => b.potentialSavingKg - a.potentialSavingKg)
    .slice(0, 3);

  return {
    vsAverageIndian,
    vsEcoConscious,
    vsRegional,
    vsGlobal,
    vsParisTarget,
    improvementOpportunities: opportunities,
  };
}
