export type Method = 'card' | 'cash' | 'voucher';

export function charge(method: Method, amountCents: number): string {
  return `${method}:${amountCents}`;
}

export function chargeAll(amounts: number[]): string[] {
  const method = 'card';
  return amounts.map((amountCents) => charge(method, amountCents));
}

export type PaymentEvent =
  | { type: 'captured'; amountCents: number }
  | { type: 'refunded'; amountCents: number; reason: string }
  | { type: 'failed'; code: 'card_declined' | 'expired_card' };

export function refundReasons(events: PaymentEvent[]): string[] {
  const reasons: string[] = [];
  for (const event of events) {
    if (event.type === 'refunded') reasons.push(event.reason);
  }
  return reasons;
}

export function heldCents(events: PaymentEvent[]): number {
  let total = 0;
  for (const event of events) {
    switch (event.type) {
      case 'captured':
        total += event.amountCents;
        break;
      case 'refunded':
        total -= event.amountCents;
        break;
      case 'failed':
        break;
      default:
        assertNever(event);
    }
  }
  return total;
}

export type SubscriptionStatus = 'active' | 'paused' | 'cancelled';

export function assertNever(value: never): never {
  throw new Error(`unexpected value: ${JSON.stringify(value)}`);
}

export function statusLabel(status: SubscriptionStatus): string {
  switch (status) {
    case 'active':
      return 'Active';
    case 'paused':
      return 'Paused';
    case 'cancelled':
      return 'Cancelled';
    default:
      return assertNever(status);
  }
}
