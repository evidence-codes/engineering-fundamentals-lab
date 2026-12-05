export const CURRENCIES = ['EUR', 'USD', 'GBP'] as const;
export type Currency = (typeof CURRENCIES)[number];

export type FailureCode = 'card_declined' | 'insufficient_funds' | 'expired_card';

export type PaymentEvent =
  | { type: 'authorised'; amountCents: number }
  | { type: 'captured'; amountCents: number }
  | { type: 'refunded'; amountCents: number; reason: string }
  | { type: 'failed'; code: FailureCode };

export function parseCurrency(text: string): Currency | undefined {
  const upper = text.trim().toUpperCase();
  return CURRENCIES.find((currency) => currency === upper);
}

export function assertNever(value: never): never {
  throw new Error(`unexpected value: ${JSON.stringify(value)}`);
}

export function balance(events: readonly PaymentEvent[]): number {
  let total = 0;
  for (const event of events) {
    switch (event.type) {
      case 'captured':
        total += event.amountCents;
        break;
      case 'refunded':
        total -= event.amountCents;
        break;
      case 'authorised':
      case 'failed':
        break;
      default:
        assertNever(event);
    }
  }
  return total;
}

function units(cents: number): string {
  return (cents / 100).toFixed(2);
}

export function describe(event: PaymentEvent): string {
  switch (event.type) {
    case 'authorised':
      return `authorised ${units(event.amountCents)}`;
    case 'captured':
      return `captured ${units(event.amountCents)}`;
    case 'refunded':
      return `refunded ${units(event.amountCents)} (${event.reason})`;
    case 'failed':
      return `failed: ${event.code.replaceAll('_', ' ')}`;
    default:
      return assertNever(event);
  }
}
