/**
 * Shopping Carbon Emissions Calculator
 *
 * Emission factors sourced from:
 * - Ellen MacArthur Foundation (2017) — fashion industry lifecycle
 * - UN Environment Programme — electronics LCA data
 * - Ritchie & Roser (2020), OurWorldInData — consumer goods
 * - GHG Protocol product lifecycle standards
 */

export type ShoppingCategory =
  | 'online_order'
  | 'clothing'
  | 'electronics'
  | 'luxury'
  | 'groceries'
  | 'appliances';

export interface ShoppingFactor {
  category: ShoppingCategory;
  label: string;
  kgCO2PerItem: number;
  source: string;
  description: string;
}

/** Emission factors: kg CO₂-eq per item purchased */
export const SHOPPING_FACTORS: Record<ShoppingCategory, ShoppingFactor> = {
  online_order: {
    category: 'online_order',
    label: 'Online Order (misc)',
    kgCO2PerItem: 1.2,
    source: 'MIT Sustainable Logistics, 2021',
    description: 'Average online order including packaging and last-mile delivery',
  },
  clothing: {
    category: 'clothing',
    label: 'Clothing Item',
    kgCO2PerItem: 10.0,
    source: 'Ellen MacArthur Foundation, 2017',
    description: 'Average garment lifecycle (manufacturing + transport)',
  },
  electronics: {
    category: 'electronics',
    label: 'Electronics (phone/gadget)',
    kgCO2PerItem: 60.0,
    source: 'UN Environment, Electronics LCA 2021',
    description: 'Smartphone-class device manufacturing + transport',
  },
  luxury: {
    category: 'luxury',
    label: 'Luxury Item',
    kgCO2PerItem: 120.0,
    source: 'GHG Protocol Product Standard, OurWorldInData 2020',
    description: 'High-end goods (watches, bags, jewelry) manufacturing',
  },
  groceries: {
    category: 'groceries',
    label: 'Grocery Trip',
    kgCO2PerItem: 0.5,
    source: 'Poore & Nemecek (2018), packaging overhead',
    description: 'Single grocery run including packaging and transport to store',
  },
  appliances: {
    category: 'appliances',
    label: 'Home Appliance',
    kgCO2PerItem: 150.0,
    source: 'European Environment Agency, Appliance LCA 2022',
    description: 'Large appliance (fridge, washing machine) manufacturing',
  },
};

export type ShoppingInputMap = Partial<Record<ShoppingCategory, number>>;

export interface ShoppingResult {
  monthlyKg: number;
  annualKg: number;
  breakdown: Record<ShoppingCategory, number>;
  explanation: {
    formula: string;
    factor: string;
    factorSource: string;
    category: string;
    whyItMatters: string;
  };
}

/**
 * Calculate monthly shopping emissions from per-category item counts.
 *
 * Formula: Σ (items_per_category × factor_kg) summed over all categories / 12 months (annual to monthly)
 * Note: user inputs are annual quantities; we divide by 12 for monthly.
 */
export function calculateShopping(input: ShoppingInputMap): ShoppingResult {
  const breakdown = {} as Record<ShoppingCategory, number>;
  let annualKg = 0;
  const formulaParts: string[] = [];
  const sources: string[] = [];

  for (const [cat, count] of Object.entries(input) as [ShoppingCategory, number][]) {
    if (!count || count <= 0) continue;
    const factor = SHOPPING_FACTORS[cat];
    const catKg = count * factor.kgCO2PerItem;
    breakdown[cat] = catKg;
    annualKg += catKg;
    formulaParts.push(`${count} ${factor.label} × ${factor.kgCO2PerItem} kg`);
    sources.push(factor.source);
  }

  const monthlyKg = annualKg / 12;

  return {
    monthlyKg: parseFloat(monthlyKg.toFixed(2)),
    annualKg: parseFloat(annualKg.toFixed(2)),
    breakdown,
    explanation: {
      formula:
        formulaParts.length > 0
          ? `(${formulaParts.join(' + ')}) ÷ 12 = ${monthlyKg.toFixed(2)} kg CO₂/month`
          : '0 kg CO₂/month (no purchases recorded)',
      factor: 'Per-item lifecycle factors (see breakdown)',
      factorSource: [...new Set(sources)].join('; '),
      category: 'Shopping → Consumer Goods',
      whyItMatters:
        'Manufacturing consumer goods accounts for ~45% of global CO₂ emissions when including supply chains. Reducing, reusing, and buying second-hand are powerful actions.',
    },
  };
}
