export interface EmissionFactor {
  activityType: string;
  label: string;
  factor: number; // kg CO2 per unit
  unit: string;
  category: Category;
}

export type Category = 'transport' | 'energy' | 'food' | 'shopping' | 'waste';

export const EMISSION_FACTORS: EmissionFactor[] = [
  // Transport
  { activityType: 'car_petrol', label: 'Car (Petrol)', factor: 0.21, unit: 'km', category: 'transport' },
  { activityType: 'car_diesel', label: 'Car (Diesel)', factor: 0.17, unit: 'km', category: 'transport' },
  { activityType: 'car_electric', label: 'Car (Electric)', factor: 0.05, unit: 'km', category: 'transport' },
  { activityType: 'bus', label: 'Bus', factor: 0.10, unit: 'km', category: 'transport' },
  { activityType: 'train', label: 'Train', factor: 0.04, unit: 'km', category: 'transport' },
  { activityType: 'flight_short', label: 'Flight (Short-haul)', factor: 0.25, unit: 'km', category: 'transport' },
  { activityType: 'flight_long', label: 'Flight (Long-haul)', factor: 0.15, unit: 'km', category: 'transport' },
  { activityType: 'bike', label: 'Bicycle', factor: 0, unit: 'km', category: 'transport' },
  { activityType: 'walk', label: 'Walking', factor: 0, unit: 'km', category: 'transport' },
  // Energy
  { activityType: 'electricity', label: 'Electricity', factor: 0.4, unit: 'kWh', category: 'energy' },
  { activityType: 'natural_gas', label: 'Natural Gas', factor: 2.0, unit: 'kWh', category: 'energy' },
  { activityType: 'heating_oil', label: 'Heating Oil', factor: 2.5, unit: 'liters', category: 'energy' },
  // Food
  { activityType: 'beef', label: 'Beef', factor: 27.0, unit: 'kg', category: 'food' },
  { activityType: 'lamb', label: 'Lamb', factor: 39.0, unit: 'kg', category: 'food' },
  { activityType: 'pork', label: 'Pork', factor: 12.0, unit: 'kg', category: 'food' },
  { activityType: 'chicken', label: 'Chicken', factor: 6.9, unit: 'kg', category: 'food' },
  { activityType: 'fish', label: 'Fish', factor: 5.0, unit: 'kg', category: 'food' },
  { activityType: 'dairy', label: 'Dairy Products', factor: 3.0, unit: 'kg', category: 'food' },
  { activityType: 'vegetables', label: 'Vegetables', factor: 0.5, unit: 'kg', category: 'food' },
  { activityType: 'fruits', label: 'Fruits', factor: 0.8, unit: 'kg', category: 'food' },
  // Shopping
  { activityType: 'clothing', label: 'Clothing', factor: 15.0, unit: 'items', category: 'shopping' },
  { activityType: 'electronics', label: 'Electronics', factor: 50.0, unit: 'items', category: 'shopping' },
  { activityType: 'furniture', label: 'Furniture', factor: 30.0, unit: 'items', category: 'shopping' },
  // Waste
  { activityType: 'landfill', label: 'Landfill Waste', factor: 0.5, unit: 'kg', category: 'waste' },
  { activityType: 'recycling', label: 'Recycling', factor: 0.1, unit: 'kg', category: 'waste' },
  { activityType: 'compost', label: 'Composting', factor: 0.05, unit: 'kg', category: 'waste' },
];

export function calculateCO2(activityType: string, amount: number): number {
  const factor = EMISSION_FACTORS.find((f) => f.activityType === activityType);
  if (!factor) return 0;
  return Math.round(amount * factor.factor * 100) / 100;
}

export function getFactor(activityType: string): EmissionFactor | undefined {
  return EMISSION_FACTORS.find((f) => f.activityType === activityType);
}

export function getFactorsByCategory(category: Category): EmissionFactor[] {
  return EMISSION_FACTORS.filter((f) => f.category === category);
}

export function getCategoryLabel(category: Category): string {
  const labels: Record<Category, string> = {
    transport: 'Transport',
    energy: 'Energy',
    food: 'Food',
    shopping: 'Shopping',
    waste: 'Waste',
  };
  return labels[category];
}

export function getCategoryColor(category: Category): string {
  const colors: Record<Category, string> = {
    transport: '#3b82f6',
    energy: '#f59e0b',
    food: '#10b981',
    shopping: '#8b5cf6',
    waste: '#ef4444',
  };
  return colors[category];
}
