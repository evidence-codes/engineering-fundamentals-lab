export function normaliseTags(input: string | string[]): string[] {
  const parts = Array.isArray(input) ? input : input.split(',');
  return parts.map((tag) => tag.trim().toLowerCase()).filter((tag) => tag !== '');
}

export interface Order {
  id: string;
  status: 'paid' | 'shipped';
  total: number;
}

export type DraftOrder = Omit<Order, 'status'> & { status: 'draft' };

export function newDraft(id: string): DraftOrder {
  return { id, status: 'draft', total: 0 };
}

export type Settings = { retries: number; timeoutMs: number; verbose: boolean };

const KEYS = ['retries', 'timeoutMs', 'verbose'] as const;

export function withOverrides(defaults: Settings, overrides: Partial<Settings>): Settings & { overridden: string[] } {
  const result: Settings = { ...defaults };
  const overridden: string[] = [];
  for (const key of KEYS) {
    const value = overrides[key];
    if (value === undefined) continue;
    (result as Record<typeof key, Settings[typeof key]>)[key] = value;
    overridden.push(key);
  }
  return { ...result, overridden };
}
