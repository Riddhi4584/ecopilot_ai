/**
 * Food / Diet Carbon Emissions Calculator
 *
 * Emission factors sourced from:
 * - Poore & Nemecek (2018), Science — "Reducing food's environmental impacts"
 * - FAOSTAT India food supply data, 2022
 * - Oxford University Food Climate Research Network
 */

export type DietType = 'vegan' | 'vegetarian' | 'mixed' | 'non-veg' | 'heavy-meat';

export interface DietFactor {
  type: DietType;
  label: string;
  kgCO2PerDay: number;
  source: string;
  description: string;
}

/** Daily diet emission factors: kg CO₂-eq per person per day */
export const DIET_FACTORS: Record<DietType, DietFactor> = {
  vegan: {
    type: 'vegan',
    label: 'Vegan',
    kgCO2PerDay: 1.1,
    source: 'Poore & Nemecek (2018), Science',
    description: 'Plant-based diet only; no animal products',
  },
  vegetarian: {
    type: 'vegetarian',
    label: 'Vegetarian',
    kgCO2PerDay: 1.7,
    source: 'Poore & Nemecek (2018), Science',
    description: 'Lacto-vegetarian diet; includes dairy and eggs',
  },
  mixed: {
    type: 'mixed',
    label: 'Mixed Diet',
    kgCO2PerDay: 3.3,
    source: 'Poore & Nemecek (2018), Science',
    description: 'Omnivore diet with moderate meat consumption (~50g/day)',
  },
  'non-veg': {
    type: 'non-veg',
    label: 'Non-Vegetarian',
    kgCO2PerDay: 5.6,
    source: 'Poore & Nemecek (2018), Science; FAOSTAT India 2022',
    description: 'High meat consumption including red meat (>100g/day)',
  },
  'heavy-meat': {
    type: 'heavy-meat',
    label: 'Heavy Meat Eater',
    kgCO2PerDay: 7.2,
    source: 'Poore & Nemecek (2018), Science',
    description: 'Very high meat consumption, predominantly red meat (>200g/day)',
  },
};

export interface FoodInput {
  dietType: DietType;
  foodWastePercent?: number; // 0–100, how much food is wasted
}

export interface FoodResult {
  monthlyKg: number;
  annualKg: number;
  explanation: {
    formula: string;
    factor: string;
    factorSource: string;
    category: string;
    whyItMatters: string;
  };
}

/**
 * Calculate monthly and annual food emissions.
 *
 * Formula: dailyFactor × 30.44 days/month × (1 + wasteMultiplier)
 */
export function calculateFood(input: FoodInput): FoodResult {
  const factor = DIET_FACTORS[input.dietType];
  const daysPerMonth = 30.44;
  const wasteMultiplier = (input.foodWastePercent ?? 0) / 100;
  const effectiveFactor = factor.kgCO2PerDay * (1 + wasteMultiplier);

  const monthlyKg = effectiveFactor * daysPerMonth;
  const annualKg = monthlyKg * 12;

  const wasteNote =
    input.foodWastePercent && input.foodWastePercent > 0
      ? ` + ${input.foodWastePercent}% food waste adjustment`
      : '';

  return {
    monthlyKg: parseFloat(monthlyKg.toFixed(2)),
    annualKg: parseFloat(annualKg.toFixed(2)),
    explanation: {
      formula: `${factor.kgCO2PerDay} kg CO₂/day × 30.44 days/month${wasteNote} = ${monthlyKg.toFixed(2)} kg CO₂/month`,
      factor: `${factor.kgCO2PerDay} kg CO₂/day (${factor.label})`,
      factorSource: factor.source,
      category: `Food → ${factor.label}`,
      whyItMatters:
        'Food systems account for 26% of global GHG emissions. Beef produces 20× more emissions than plant proteins per gram. Shifting to plant-rich diets is one of the highest-impact individual actions.',
    },
  };
}
