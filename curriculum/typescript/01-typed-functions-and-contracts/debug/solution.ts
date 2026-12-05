export function averageRating(values: readonly number[]): number {
  if (values.length === 0) throw new RangeError('cannot average an empty list of ratings');
  let sum = 0;
  for (const value of values) sum += value;
  return sum / values.length;
}

export function priceOf(catalog: Record<string, number>, sku: string): number | undefined {
  return Object.hasOwn(catalog, sku) ? catalog[sku] : undefined;
}

export function applyDiscount(cents: number, percent: number): number {
  if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
    throw new RangeError(`percent must be between 0 and 100, got ${percent}`);
  }
  return Math.round(cents - (cents * percent) / 100);
}
