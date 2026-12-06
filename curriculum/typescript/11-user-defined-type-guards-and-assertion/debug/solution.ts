export type User = { id: string; name: string };

export function isUser(input: unknown): input is User {
  return (
    typeof input === 'object' && input !== null &&
    'id' in input && typeof input.id === 'string' &&
    'name' in input && typeof input.name === 'string'
  );
}

/** "Hello, ADA" for a user, "Hello, stranger" for anything else. */
export function greet(input: unknown): string {
  return isUser(input) ? `Hello, ${input.name.toUpperCase()}` : 'Hello, stranger';
}

export function assertDefined<T>(value: T | undefined, name: string): asserts value is T {
  if (value === undefined) throw new Error(`${name} is required`);
}

/** The port from a config object; throws if it is missing. */
export function portOf(config: { port?: number }): number {
  assertDefined(config.port, 'port');
  return config.port;
}

/** Positive numbers are kept; strings are parsed; anything else, including 0 and negatives, is 0. */
export function quantity(q: number | string): number {
  if (typeof q === 'number') return q > 0 ? q : 0;
  const parsed = Number.parseInt(q.trim(), 10);
  return parsed > 0 ? parsed : 0;
}
