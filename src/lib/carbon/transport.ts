/**
 * Transport Carbon Emissions Calculator
 *
 * Emission factors sourced from:
 * - IPCC AR6 WG3 (2022), Table A.III.2
 * - Ministry of Road Transport & Highways, India (2022)
 * - IEA Emissions Factors 2023
 */

export type TransportMode = 'petrol' | 'diesel' | 'cng' | 'ev' | 'bus' | 'metro' | 'none';

export interface TransportEmissionFactor {
  mode: TransportMode;
  label: string;
  kgCO2PerKm: number;
  source: string;
  description: string;
}

/** Emission factors: kg CO₂ per km per passenger */
export const TRANSPORT_FACTORS: Record<TransportMode, TransportEmissionFactor> = {
  petrol: {
    mode: 'petrol',
    label: 'Petrol Car',
    kgCO2PerKm: 0.171,
    source: 'IPCC AR6 WG3, Table A.III.2',
    description: 'Average petrol passenger car, India fleet mix',
  },
  diesel: {
    mode: 'diesel',
    label: 'Diesel Car',
    kgCO2PerKm: 0.168,
    source: 'IPCC AR6 WG3, Table A.III.2',
    description: 'Average diesel passenger car, India fleet mix',
  },
  cng: {
    mode: 'cng',
    label: 'CNG Vehicle',
    kgCO2PerKm: 0.115,
    source: 'MoRTH India, 2022',
    description: 'Compressed Natural Gas passenger vehicle',
  },
  ev: {
    mode: 'ev',
    label: 'Electric Vehicle',
    kgCO2PerKm: 0.06,
    source: 'IEA Emissions Factors 2023, India grid 0.82 kg/kWh',
    description: 'Battery EV on India grid average electricity',
  },
  bus: {
    mode: 'bus',
    label: 'Bus',
    kgCO2PerKm: 0.089,
    source: 'IPCC AR6 WG3, Table A.III.2',
    description: 'City/inter-city bus, per passenger-km',
  },
  metro: {
    mode: 'metro',
    label: 'Metro/Train',
    kgCO2PerKm: 0.028,
    source: 'Delhi Metro Rail Corporation LCA, 2021',
    description: 'Urban rail / metro, per passenger-km',
  },
  none: {
    mode: 'none',
    label: 'No Vehicle / Walk / Cycle',
    kgCO2PerKm: 0,
    source: 'N/A',
    description: 'Zero-emission active transport',
  },
};

export interface TransportInput {
  mode: TransportMode;
  weeklyKm: number;
}

export interface TransportResult {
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
 * Calculate monthly and annual transport emissions.
 *
 * Formula: weeklyKm × factor × 4.33 weeks/month
 */
export function calculateTransport(input: TransportInput): TransportResult {
  const factor = TRANSPORT_FACTORS[input.mode];
  const weeksPerMonth = 4.33;
  const monthlyKg = input.weeklyKm * factor.kgCO2PerKm * weeksPerMonth;
  const annualKg = monthlyKg * 12;

  return {
    monthlyKg: parseFloat(monthlyKg.toFixed(2)),
    annualKg: parseFloat(annualKg.toFixed(2)),
    explanation: {
      formula: `${input.weeklyKm} km/week × ${factor.kgCO2PerKm} kg CO₂/km × 4.33 weeks/month = ${monthlyKg.toFixed(2)} kg CO₂/month`,
      factor: `${factor.kgCO2PerKm} kg CO₂/km (${factor.label})`,
      factorSource: factor.source,
      category: `Transport → ${factor.label}`,
      whyItMatters:
        'Transport is India\'s fastest-growing emission sector, accounting for ~13% of national GHG emissions. Personal vehicles are the largest contributor within transport.',
    },
  };
}
