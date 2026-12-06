export type User = { id: string; name: string };

export function isUser(input: unknown): value is User {
  return typeof input === 'object' && input !== null && 'id' in input;
}

/** "Hello, ADA" for a user, "Hello, stranger" for anything else. */
export function greet(input: unknown): string {
  return isUser(input) ? `Hello, ${input.name.toUpperCase()}` : 'Hello, stranger';
}

export const assertDefined = <T>(value: T | undefined, name: string): asserts value is T => {
  if (value === undefined) throw new Error(`${name} is required`);
};

/** The port from a config object; throws if it is missing. */
export function portOf(config: { port?: number }): number {
  assertDefined(config.port, 'port');
  return config.port;
}

function isPositiveNumber(q: number | string): q is number {
  return typeof q === 'number' && q > 0;
}

/** Positive numbers are kept; strings are parsed; anything else, including 0 and negatives, is 0. */
export function quantity(q: number | string): number {
  if (isPositiveNumber(q)) return q;
  const parsed = Number.parseInt(q.trim(), 10);
  return parsed > 0 ? parsed : 0;
}
