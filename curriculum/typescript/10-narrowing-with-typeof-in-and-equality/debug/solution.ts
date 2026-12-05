export type Owner = { name: string } | { email: string };

/** Milliseconds; undefined means the default of 5000, and 0 means "no timeout". */
export function timeoutMs(value: number | undefined): number {
  if (value === undefined) return 5000;
  return value;
}

/** The owner's name, or their email if they have no name. */
export function displayName(owner: Owner): string {
  return 'name' in owner ? owner.name : owner.email;
}

/** A list counts its items, a single string counts as 1, and null counts as 0. */
export function itemCount(items: string[] | string | null): number {
  if (items === null) return 0;
  if (Array.isArray(items)) return items.length;
  return 1;
}

/** A percentage from 0 to 100, given as a number or a numeric string. */
export function parsePercent(input: number | string): number | undefined {
  const n = typeof input === 'number' ? input : Number(input.trim());
  if (!Number.isFinite(n) || n < 0 || n > 100) return undefined;
  return n;
}
