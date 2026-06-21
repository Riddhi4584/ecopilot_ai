/**
 * Carbon Explainability Layer
 *
 * Centralizes all explanation types. Each calculation module
 * returns an ExplanationRecord alongside its numeric output.
 */

export interface ExplanationRecord {
  /** The numeric value being explained (e.g. 41.04) */
  value?: number;
  /** Human-readable formula string (e.g. "180 km × 0.171 kg/km × 4.33 = 133.6 kg CO₂/month") */
  formula: string;
  /** The emission factor used (e.g. "0.171 kg CO₂/km (Petrol car)") */
  factor: string;
  /** Scientific / official source citation */
  factorSource: string;
  /** Category breadcrumb (e.g. "Transport → Petrol Car") */
  category: string;
  /** Plain-language explanation of why this number matters */
  whyItMatters: string;
  /** Optional: URL to the source document */
  sourceUrl?: string;
}

/** Color-coded severity of a carbon contribution */
export type ExplainSeverity = 'critical' | 'high' | 'moderate' | 'low' | 'minimal';

/**
 * Determine severity level based on a category's share of total emissions.
 */
export function getSeverity(sharePercent: number): ExplainSeverity {
  if (sharePercent >= 40) return 'critical';
  if (sharePercent >= 25) return 'high';
  if (sharePercent >= 15) return 'moderate';
  if (sharePercent >= 5)  return 'low';
  return 'minimal';
}

/** Map severity to a display color (CSS HSL) */
export const SEVERITY_COLORS: Record<ExplainSeverity, string> = {
  critical: 'hsl(0, 72%, 51%)',
  high:     'hsl(25, 95%, 53%)',
  moderate: 'hsl(45, 93%, 47%)',
  low:      'hsl(142, 71%, 45%)',
  minimal:  'hsl(142, 71%, 60%)',
};

/** Known scientific source URLs */
export const SOURCE_URLS: Record<string, string> = {
  'IPCC AR6 WG3': 'https://www.ipcc.ch/report/ar6/wg3/',
  'Poore & Nemecek (2018)': 'https://doi.org/10.1126/science.aaq0216',
  'CEA CO₂ Baseline Database': 'https://cea.nic.in/annual-growth-rate/',
  'Ellen MacArthur Foundation, 2017': 'https://ellenmacarthurfoundation.org/a-new-textiles-economy',
  'World Bank': 'https://data.worldbank.org/indicator/EN.ATM.CO2E.PC',
};

/**
 * Attach a source URL to an explanation record if the source is known.
 */
export function withSourceUrl(explanation: ExplanationRecord): ExplanationRecord {
  const matchedSource = Object.keys(SOURCE_URLS).find(key =>
    explanation.factorSource.includes(key)
  );
  return {
    ...explanation,
    sourceUrl: matchedSource ? SOURCE_URLS[matchedSource] : undefined,
  };
}
