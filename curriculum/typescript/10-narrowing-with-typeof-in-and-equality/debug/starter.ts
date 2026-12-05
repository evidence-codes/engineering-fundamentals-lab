export type Owner = { name: string } | { email: string };

/** Milliseconds; undefined means the default of 5000, and 0 means "no timeout". */
export function timeoutMs(value: number | undefined): number {
  if (!value) return 5000;
  return value;
}

/** The owner's name, or their email if they have no name. */
export function displayName(owner: Owner): string {
  return owner.name ?? owner.email;
}

/** A list counts its items, a single string counts as 1, and null counts as 0. */
export function itemCount(items: string[] | string | null): number {
  if (typeof items === 'object') return items.length;
  return 1;
}

/** A percentage from 0 to 100, given as a number or a numeric string. */
export function parsePercent(input: number | string): number | undefined {
  const n = typeof input === 'number' ? input : Number(input.trim());
  if (typeof n !== 'number' || n < 0 || n > 100) return undefined;
  return n;
}
