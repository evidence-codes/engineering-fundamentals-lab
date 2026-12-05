export type Method = 'card' | 'cash' | 'voucher';

export function charge(method: Method, amountCents: number): string {
  return `${method}:${amountCents}`;
}

export function chargeAll(amounts: number[]): string[] {
  let method = 'card';
  return amounts.map((amountCents) => charge(method, amountCents));
}

export type PaymentEvent =
  | { type: 'captured'; amountCents: number }
  | { type: 'refunded'; amountCents: number; reason: string }
  | { type: 'failed'; code: 'card_declined' | 'expired_card' };

export function refundReasons(events: PaymentEvent[]): string[] {
  const reasons: string[] = [];
  for (const event of events) {
    if (event.type === 'refund') reasons.push(event.reason);
  }
  return reasons;
}

export function heldCents(events: PaymentEvent[]): number {
  let total = 0;
  for (const event of events) {
    if (event.type !== 'failed') total += event.amountCents;
  }
  return total;
}

export type SubscriptionStatus = 'active' | 'paused' | 'cancelled';

export function assertNever(value: never): never {
  throw new Error(`unexpected value: ${JSON.stringify(value)}`);
}

export function statusLabel(status: SubscriptionStatus): string {
  switch (status) {
    case 'cancelled':
      return 'Cancelled';
    default:
      return 'Active';
  }
}
