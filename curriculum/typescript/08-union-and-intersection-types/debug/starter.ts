export function normaliseTags(input: string | string[]): string[] {
  return input
    .toLowerCase()
    .split(',')
    .map((tag) => tag.trim())
    .filter((tag) => tag !== '');
}

export interface Order {
  id: string;
  status: 'paid' | 'shipped';
  total: number;
}

export type DraftOrder = Order & { status: 'draft' };

export function newDraft(id: string): DraftOrder {
  return { id, status: 'draft', total: 0 };
}

export type Settings = { retries: number; timeoutMs: number; verbose: boolean };

export function withOverrides(defaults: Settings, overrides: Partial<Settings>): Settings & { overridden: string[] } {
  return { ...overrides, ...defaults, overridden: Object.keys(overrides) };
}
