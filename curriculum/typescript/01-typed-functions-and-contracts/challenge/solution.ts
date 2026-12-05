export interface LineItem {
  sku: string;
  unitCents: number;
  quantity: number;
}

export interface PricingOptions {
  discountPercent?: number;
  taxPercent?: number;
}

export interface Totals {
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
}

export function subtotal(items: readonly LineItem[]): number {
  let sum = 0;
  for (const item of items) {
    if (!Number.isInteger(item.unitCents) || item.unitCents < 0) {
      throw new RangeError(`${item.sku}: unitCents must be a non-negative integer`);
    }
    if (!Number.isInteger(item.quantity) || item.quantity < 1) {
      throw new RangeError(`${item.sku}: quantity must be a positive integer`);
    }
    sum += item.unitCents * item.quantity;
  }
  return sum;
}

function checkPercent(name: string, value: number): void {
  if (!Number.isFinite(value) || value < 0 || value > 100) {
    throw new RangeError(`${name} must be between 0 and 100, got ${value}`);
  }
}

export function calculateTotals(
  items: readonly LineItem[],
  { discountPercent = 0, taxPercent = 0 }: PricingOptions = {},
): Totals {
  checkPercent('discountPercent', discountPercent);
  checkPercent('taxPercent', taxPercent);
  const sub = subtotal(items);
  const discount = Math.round((sub * discountPercent) / 100);
  const tax = Math.round(((sub - discount) * taxPercent) / 100);
  return { subtotal: sub, discount, tax, total: sub - discount + tax };
}
