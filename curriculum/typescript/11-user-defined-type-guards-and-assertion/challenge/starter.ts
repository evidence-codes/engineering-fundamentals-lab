export type Order = {
  id: string;
  amountCents: number;
  tags: string[];
  note?: string;
};

/** A non-null object that is not an array. This one is done: note its return type. */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Whether value is an Order. Make this a type guard. */
export function isOrder(value: unknown): boolean {
  return false;
}

/** Throws a TypeError naming the problem unless value is an Order. Make this an assertion function. */
export function assertOrder(value: unknown): void {
  throw new TypeError('Invalid order: not implemented');
}

/** Whether the order has a non-blank note. Make this a type guard that proves `note` is a string. */
export function hasNote(order: Order): boolean {
  return false;
}

/** The values that are Orders, in order. */
export function validOrders(values: unknown[]): Order[] {
  return [];
}
