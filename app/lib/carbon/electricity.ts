/**
 * Electricity Carbon Emissions Calculator
 *
 * Emission factor sourced from:
 * - Central Electricity Authority (CEA), India — CO₂ Baseline Database v18 (2022)
 * - Grid emission factor for India: 0.82 kg CO₂/kWh (national average)
 */

export const ELECTRICITY_FACTORS = {
  indiaGrid: {
    kgCO2PerKwh: 0.82,
    source: 'CEA CO₂ Baseline Database v18, 2022 (India national average)',
    description:
      'India national grid average emission factor. Varies by state: e.g. Gujarat ~0.9, Karnataka ~0.6 due to renewables.',
  },
  renewable: {
    kgCO2PerKwh: 0.04,
    source: 'IPCC AR6 lifecycle, solar/wind lifecycle average',
    description: 'Rooftop solar or green tariff electricity (lifecycle emissions)',
  },
} as const;

export type ElectricitySource = 'grid' | 'renewable';

export interface ElectricityInput {
  monthlyKwh: number;
  source?: ElectricitySource;
}

export interface ElectricityResult {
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
 * Calculate monthly and annual electricity emissions.
 *
 * Formula: monthlyKwh × emission factor (kg CO₂/kWh)
 */
export function calculateElectricity(input: ElectricityInput): ElectricityResult {
  const src = input.source ?? 'grid';
  const factorKey = src === 'renewable' ? 'renewable' : 'indiaGrid';
  const factor = ELECTRICITY_FACTORS[factorKey];

  const monthlyKg = input.monthlyKwh * factor.kgCO2PerKwh;
  const annualKg = monthlyKg * 12;

  return {
    monthlyKg: parseFloat(monthlyKg.toFixed(2)),
    annualKg: parseFloat(annualKg.toFixed(2)),
    explanation: {
      formula: `${input.monthlyKwh} kWh/month × ${factor.kgCO2PerKwh} kg CO₂/kWh = ${monthlyKg.toFixed(2)} kg CO₂/month`,
      factor: `${factor.kgCO2PerKwh} kg CO₂/kWh (${src === 'renewable' ? 'Renewable' : 'India Grid'})`,
      factorSource: factor.source,
      category: 'Electricity → Home Consumption',
      whyItMatters:
        'India\'s coal-heavy electricity grid (73% coal in 2022) means every kWh carries a significant carbon cost. Switching to renewables can cut this by 95%.',
    },
  };
}
