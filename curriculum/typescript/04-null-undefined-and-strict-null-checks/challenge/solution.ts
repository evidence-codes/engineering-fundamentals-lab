export interface User {
  id: string;
  name?: string | null;
  email?: string;
  address?: { city?: string | null };
}

export function displayName(user: User): string {
  if (typeof user.name === 'string' && user.name.trim() !== '') {
    return user.name.trim();
  }
  const localPart = user.email?.split('@')[0];
  return localPart ? localPart : 'Anonymous';
}

export function retryCount(settings: { retries?: number }): number {
  return settings.retries ?? 3;
}

export function findCity(users: Map<string, User>, id: string): string | undefined {
  return users.get(id)?.address?.city ?? undefined;
}

export function parseOptionalInt(raw: string | undefined): number | undefined {
  if (raw === undefined || raw.trim() === '') return undefined;
  const value = Number(raw);
  if (!Number.isInteger(value)) {
    throw new RangeError(`not an integer: "${raw}"`);
  }
  return value;
}
