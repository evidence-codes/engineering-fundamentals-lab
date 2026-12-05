export interface User {
  id: number;
  name: string;
}

export function findUserName(users: User[], id: number): string {
  const user = users.find(u => u.id === id);
  return user?.name ?? 'unknown';
}

function parseStrict(text: string): number {
  if (!/^\d+(\.\d+)?%$/.test(text.trim())) {
    throw `not a percentage: ${text}`;
  }
  return Number(text.trim().slice(0, -1));
}

export function parsePercent(text: string): number | { error: string } {
  try {
    return parseStrict(text);
  } catch (err) {
    return { error: err instanceof Error ? err.message : String(err) };
  }
}

export function formatTotals(totals: Record<string, number>): string {
  return Object.entries(totals).map(([name, value]) => `${name}=${value}`).join(', ');
}
