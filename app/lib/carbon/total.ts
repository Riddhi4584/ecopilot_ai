/**
 * Total Carbon Footprint Aggregator
 *
 * Combines transport, electricity, food, shopping, and waste
 * into a single CarbonBreakdown object.
 */

import { calculateTransport, type TransportInput, type TransportResult } from './transport';
import { calculateElectricity, type ElectricityInput, type ElectricityResult } from './electricity';
import { calculateFood, type FoodInput, type FoodResult } from './food';
import { calculateShopping, type ShoppingInputMap, type ShoppingResult } from './shopping';
import { calculateWaste, type WasteInput, type WasteResult } from './waste';

export interface LifestyleInputs {
  transport: TransportInput;
  electricity: ElectricityInput;
  food: FoodInput;
  shopping: ShoppingInputMap;
  waste: WasteInput;
}

export interface CarbonBreakdown {
  transport: TransportResult;
  electricity: ElectricityResult;
  food: FoodResult;
  shopping: ShoppingResult;
  waste: WasteResult;

  // Totals
  totalMonthlyKg: number;
  totalAnnualKg: number;

  // Percentage share per category (of monthly total)
  shares: {
    transport: number;
    electricity: number;
    food: number;
    shopping: number;
    waste: number;
  };

  // Top emission category
  topCategory: 'transport' | 'electricity' | 'food' | 'shopping' | 'waste';
}

/**
 * Calculate the full carbon breakdown from all lifestyle inputs.
 */
export function calculateTotal(inputs: LifestyleInputs): CarbonBreakdown {
  const transport = calculateTransport(inputs.transport);
  const electricity = calculateElectricity(inputs.electricity);
  const food = calculateFood(inputs.food);
  const shopping = calculateShopping(inputs.shopping);
  const waste = calculateWaste(inputs.waste);

  const totalMonthlyKg =
    transport.monthlyKg +
    electricity.monthlyKg +
    food.monthlyKg +
    shopping.monthlyKg +
    waste.monthlyKg;

  const totalAnnualKg = totalMonthlyKg * 12;

  const safeTotal = totalMonthlyKg || 1; // avoid division by zero

  const shares = {
    transport: parseFloat(((transport.monthlyKg / safeTotal) * 100).toFixed(1)),
    electricity: parseFloat(((electricity.monthlyKg / safeTotal) * 100).toFixed(1)),
    food: parseFloat(((food.monthlyKg / safeTotal) * 100).toFixed(1)),
    shopping: parseFloat(((shopping.monthlyKg / safeTotal) * 100).toFixed(1)),
    waste: parseFloat(((waste.monthlyKg / safeTotal) * 100).toFixed(1)),
  };

  const entries = Object.entries(shares) as [keyof typeof shares, number][];
  const topCategory = entries.reduce((a, b) => (a[1] > b[1] ? a : b))[0];

  return {
    transport,
    electricity,
    food,
    shopping,
    waste,
    totalMonthlyKg: parseFloat(totalMonthlyKg.toFixed(2)),
    totalAnnualKg: parseFloat(totalAnnualKg.toFixed(2)),
    shares,
    topCategory,
  };
}
