export function averageRating(values: readonly number[]): number {
  let sum = 0;
  for (const value of values) sum += value;
  return sum / values.length;
}

export function priceOf(catalog: Record<string, number>, sku: string): number {
  return catalog[sku];
}

export function applyDiscount(cents: number, percent: number): number {
  return cents - cents * percent;
}
