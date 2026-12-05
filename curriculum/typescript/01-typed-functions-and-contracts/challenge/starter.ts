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
  // TODO: validate each item and sum unitCents * quantity
  return 0;
}

export function calculateTotals(items: readonly LineItem[], options?: PricingOptions): Totals {
  // TODO: apply defaults, validate percentages, compute discount, tax and total
  return { subtotal: 0, discount: 0, tax: 0, total: 0 };
}
