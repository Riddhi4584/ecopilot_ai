/**
 * Waste Carbon Emissions Calculator
 *
 * Emission factors sourced from:
 * - IPCC AR6 WG3, Chapter 7 (Waste)
 * - Central Pollution Control Board (CPCB), India — Solid Waste Management 2022
 * - EPA (US) Waste Reduction Model (WARM) — adapted for India context
 */

export const WASTE_FACTORS = {
  plastic: {
    kgCO2PerKg: 6.0,
    source: 'IPCC AR6 WG3, Chapter 7; plastic incineration lifecycle',
    description:
      'Plastic waste to landfill/incineration including production displacement',
  },
  landfill: {
    kgCO2PerKg: 0.7,
    source: 'CPCB India SWM Report 2022; IPCC AR6 methane from landfills',
    description:
      'General mixed waste to landfill — methane from decomposition (CO₂-eq)',
  },
  recycling: {
    reductionFactor: 0.3,
    source: 'EPA WARM Model, adapted',
    description: 'Recycling reduces landfill emissions by ~30% for sorted waste',
  },
} as const;

export interface WasteInput {
  weeklyPlasticKg: number;
  weeklyLandfillKg: number;
  recyclingPercent: number; // 0–100
}

export interface WasteResult {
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
 * Calculate monthly and annual waste emissions.
 *
 * Formula:
 *   plastic_monthly = weeklyPlasticKg × 4.33 × 6.0
 *   landfill_monthly = weeklyLandfillKg × 4.33 × 0.7 × (1 - recyclingFraction × 0.3)
 *   total = plastic_monthly + landfill_monthly
 */
export function calculateWaste(input: WasteInput): WasteResult {
  const weeksPerMonth = 4.33;
  const recyclingDiscount = (input.recyclingPercent / 100) * WASTE_FACTORS.recycling.reductionFactor;

  const plasticMonthly =
    input.weeklyPlasticKg * weeksPerMonth * WASTE_FACTORS.plastic.kgCO2PerKg;

  const landfillMonthly =
    input.weeklyLandfillKg *
    weeksPerMonth *
    WASTE_FACTORS.landfill.kgCO2PerKg *
    (1 - recyclingDiscount);

  const monthlyKg = plasticMonthly + landfillMonthly;
  const annualKg = monthlyKg * 12;

  const recyclingNote =
    input.recyclingPercent > 0
      ? ` (recycling ${input.recyclingPercent}% → −${(recyclingDiscount * 100).toFixed(0)}% landfill emissions)`
      : '';

  return {
    monthlyKg: parseFloat(monthlyKg.toFixed(2)),
    annualKg: parseFloat(annualKg.toFixed(2)),
    explanation: {
      formula: [
        `Plastic: ${input.weeklyPlasticKg} kg/week × 4.33 × 6.0 kg CO₂/kg = ${plasticMonthly.toFixed(2)} kg`,
        `Landfill: ${input.weeklyLandfillKg} kg/week × 4.33 × 0.7 kg CO₂/kg${recyclingNote} = ${landfillMonthly.toFixed(2)} kg`,
        `Total: ${monthlyKg.toFixed(2)} kg CO₂/month`,
      ].join('\n'),
      factor: 'Plastic: 6.0 kg CO₂/kg | Landfill: 0.7 kg CO₂/kg',
      factorSource: `${WASTE_FACTORS.plastic.source}; ${WASTE_FACTORS.landfill.source}`,
      category: 'Waste → Solid Waste Disposal',
      whyItMatters:
        'Landfills are a major source of methane (a GHG 80× more potent than CO₂ over 20 years). India generates ~62 million tonnes of waste annually, with only ~20% properly processed.',
    },
  };
}
