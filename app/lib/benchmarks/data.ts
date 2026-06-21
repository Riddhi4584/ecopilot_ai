/**
 * Sustainability Benchmarking Data
 *
 * Sources:
 * - World Bank CO₂ per capita 2022: https://data.worldbank.org/indicator/EN.ATM.CO2E.PC
 * - India per-capita emissions: ~1.8 t CO₂/year (World Bank, 2022)
 * - Global average: ~4.7 t CO₂/year (World Bank, 2022)
 * - Eco-conscious Indian urban: internal estimate based on IEA India Energy Outlook 2023
 * - Categories split per CEA, CPCB, MoRTH proportional data
 */

export interface BenchmarkProfile {
  label: string;
  description: string;
  source: string;
  annualKg: number;
  monthlyKg: number;
  categories: {
    transport: number; // annual kg
    electricity: number;
    food: number;
    shopping: number;
    waste: number;
  };
}

export const BENCHMARKS: Record<string, BenchmarkProfile> = {
  averageIndian: {
    label: 'Average Indian',
    description: 'National per-capita CO₂ average, all sources',
    source: 'World Bank CO₂ per capita, 2022',
    annualKg: 1800,
    monthlyKg: 150,
    categories: {
      transport: 540,    // 30%
      electricity: 360,  // 20%
      food: 612,         // 34%
      shopping: 180,     // 10%
      waste: 108,        // 6%
    },
  },
  ecoConscious: {
    label: 'Eco-Conscious Indian',
    description: 'Urban Indian with active sustainability practices',
    source: 'IEA India Energy Outlook 2023; internal EcoPilot estimate',
    annualKg: 800,
    monthlyKg: 66.7,
    categories: {
      transport: 200,    // metro, EV, cycling
      electricity: 130,  // energy-efficient home
      food: 310,         // vegetarian / reduced dairy
      shopping: 90,      // minimal, second-hand
      waste: 70,         // composting + recycling
    },
  },
  regionalAverage: {
    label: 'Indian Urban Average',
    description: 'Urban India average (higher than national due to energy use)',
    source: 'CPCB India SWM 2022; CEA CO₂ Baseline v18',
    annualKg: 2200,
    monthlyKg: 183.3,
    categories: {
      transport: 770,    // higher car ownership
      electricity: 528,  // AC, appliances
      food: 660,         // urban food patterns
      shopping: 154,     // urban retail
      waste: 88,
    },
  },
  globalAverage: {
    label: 'Global Average',
    description: 'World average per capita CO₂ emissions',
    source: 'World Bank CO₂ per capita, 2022',
    annualKg: 4700,
    monthlyKg: 391.7,
    categories: {
      transport: 1316,   // 28%
      electricity: 940,  // 20%
      food: 1457,        // 31%
      shopping: 517,     // 11%
      waste: 470,        // 10%
    },
  },
  parisTarget: {
    label: 'Paris Agreement Target',
    description: '1.5°C compatible per-capita budget for 2030',
    source: 'IPCC SR1.5 (2018); Carbon Brief analysis 2021',
    annualKg: 1000,
    monthlyKg: 83.3,
    categories: {
      transport: 250,
      electricity: 200,
      food: 350,
      shopping: 100,
      waste: 100,
    },
  },
};

export type BenchmarkKey = keyof typeof BENCHMARKS;
