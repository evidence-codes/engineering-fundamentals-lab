export const CURRENCIES = ['EUR', 'USD', 'GBP'];
export type Currency = (typeof CURRENCIES)[number];

export interface PaymentEvent {
  type: string;
  amountCents?: number;
  reason?: string;
  code?: string;
}

export function parseCurrency(text: string): Currency | undefined {
  return undefined;
}

export function assertNever(value: never): never {
  throw new Error(`unexpected value: ${JSON.stringify(value)}`);
}

export function balance(events: readonly PaymentEvent[]): number {
  return 0;
}

export function describe(event: PaymentEvent): string {
  return event.type;
}
