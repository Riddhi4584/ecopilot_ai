/**
 * Sustainability Score Engine
 *
 * Produces a 0–100 sustainability score and Bronze/Silver/Gold/Platinum tier
 * by comparing the user's annual carbon footprint to the Indian average.
 *
 * Reference averages (India, 2022):
 * - National average: ~1,800 kg CO₂/year (World Bank, 2022)
 * - Eco-conscious target: ~800 kg CO₂/year
 * - Global average: ~4,700 kg CO₂/year (World Bank, 2022)
 *
 * Category weights (must sum to 1.0):
 *   Transport:   35%
 *   Food:        25%
 *   Electricity: 20%
 *   Shopping:    10%
 *   Waste:       10%
 */

export type SustainabilityTier = 'Bronze' | 'Silver' | 'Gold' | 'Platinum';

export interface ScoreInput {
  transportAnnualKg: number;
  electricityAnnualKg: number;
  foodAnnualKg: number;
  shoppingAnnualKg: number;
  wasteAnnualKg: number;
}

export interface ScoreResult {
  score: number; // 0–100
  tier: SustainabilityTier;
  tierColor: string;
  categoryScores: {
    transport: number;
    electricity: number;
    food: number;
    shopping: number;
    waste: number;
  };
  explanation: {
    formula: string;
    factor: string;
    factorSource: string;
    category: string;
    whyItMatters: string;
  };
}

/** Category weights */
export const SCORE_WEIGHTS = {
  transport: 0.35,
  electricity: 0.20,
  food: 0.25,
  shopping: 0.10,
  waste: 0.10,
} as const;

/**
 * Reference values: "worst expected" per category for normalization (annual kg).
 * At or above these values → 0 score for that category.
 * At 0 kg → 100 score.
 */
export const SCORE_REFERENCE = {
  transport: 2200,   // Heavy petrol car user, 50 km/day
  electricity: 1200, // 120 kWh/month (AC-heavy household)
  food: 2500,        // Heavy meat eater
  shopping: 600,     // Multiple luxury + electronics per year
  waste: 200,        // High plastic + landfill waste
} as const;

/** Tier thresholds */
export const TIER_THRESHOLDS: { tier: SustainabilityTier; min: number; color: string }[] = [
  { tier: 'Bronze',   min: 0,  color: '#CD7F32' },
  { tier: 'Silver',   min: 40, color: '#9E9E9E' },
  { tier: 'Gold',     min: 60, color: '#F9A825' },
  { tier: 'Platinum', min: 80, color: '#00BCD4' },
];

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function categoryScore(actual: number, reference: number): number {
  // 100 at 0 kg, 0 at reference kg, linear
  return clamp(((reference - actual) / reference) * 100, 0, 100);
}

/**
 * Calculate sustainability score (0–100) and tier.
 */
export function calculateScore(input: ScoreInput): ScoreResult {
  const catScores = {
    transport:   categoryScore(input.transportAnnualKg,   SCORE_REFERENCE.transport),
    electricity: categoryScore(input.electricityAnnualKg, SCORE_REFERENCE.electricity),
    food:        categoryScore(input.foodAnnualKg,        SCORE_REFERENCE.food),
    shopping:    categoryScore(input.shoppingAnnualKg,    SCORE_REFERENCE.shopping),
    waste:       categoryScore(input.wasteAnnualKg,       SCORE_REFERENCE.waste),
  };

  const weightedScore =
    catScores.transport   * SCORE_WEIGHTS.transport +
    catScores.electricity * SCORE_WEIGHTS.electricity +
    catScores.food        * SCORE_WEIGHTS.food +
    catScores.shopping    * SCORE_WEIGHTS.shopping +
    catScores.waste       * SCORE_WEIGHTS.waste;

  const score = parseFloat(weightedScore.toFixed(1));

  const tierObj = [...TIER_THRESHOLDS].reverse().find(t => score >= t.min) ?? TIER_THRESHOLDS[0];

  return {
    score,
    tier: tierObj.tier,
    tierColor: tierObj.color,
    categoryScores: {
      transport:   parseFloat(catScores.transport.toFixed(1)),
      electricity: parseFloat(catScores.electricity.toFixed(1)),
      food:        parseFloat(catScores.food.toFixed(1)),
      shopping:    parseFloat(catScores.shopping.toFixed(1)),
      waste:       parseFloat(catScores.waste.toFixed(1)),
    },
    explanation: {
      formula: [
        `Score = (Transport×35% + Food×25% + Electricity×20% + Shopping×10% + Waste×10%)`,
        `     = (${catScores.transport.toFixed(1)}×0.35 + ${catScores.food.toFixed(1)}×0.25 + ${catScores.electricity.toFixed(1)}×0.20 + ${catScores.shopping.toFixed(1)}×0.10 + ${catScores.waste.toFixed(1)}×0.10)`,
        `     = ${score}`,
      ].join('\n'),
      factor: 'Category scores: (max_reference − actual) ÷ max_reference × 100',
      factorSource: 'World Bank CO₂ per capita 2022; India-specific reference baselines',
      category: 'Sustainability Score',
      whyItMatters:
        'Your score compares your lifestyle against realistic reference values for India. A higher score means lower emissions. Platinum (80+) represents a lifestyle compatible with 1.5°C climate targets.',
    },
  };
}
