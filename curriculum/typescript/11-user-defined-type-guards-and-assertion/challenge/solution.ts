export type Order = {
  id: string;
  amountCents: number;
  tags: string[];
  note?: string;
};

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** The first reason `value` is not an Order, or undefined if it is one. */
function orderProblem(value: unknown): string | undefined {
  if (!isRecord(value)) return 'expected an object';
  if (typeof value.id !== 'string' || value.id.trim() === '') return 'id must be a non-empty string';
  if (typeof value.amountCents !== 'number' || !Number.isInteger(value.amountCents) || value.amountCents < 0) {
    return 'amountCents must be a non-negative integer';
  }
  if (!Array.isArray(value.tags) || !value.tags.every(tag => typeof tag === 'string')) return 'tags must be an array of strings';
  if (value.note !== undefined && typeof value.note !== 'string') return 'note must be a string when present';
  return undefined;
}

export function isOrder(value: unknown): value is Order {
  return orderProblem(value) === undefined;
}

export function assertOrder(value: unknown): asserts value is Order {
  const problem = orderProblem(value);
  if (problem !== undefined) throw new TypeError(`Invalid order: ${problem}`);
}

export function hasNote(order: Order): order is Order & { note: string } {
  return typeof order.note === 'string' && order.note.trim() !== '';
}

export function validOrders(values: unknown[]): Order[] {
  return values.filter(isOrder);
}
