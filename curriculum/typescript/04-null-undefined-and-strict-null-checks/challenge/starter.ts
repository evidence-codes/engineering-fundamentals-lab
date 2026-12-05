export interface User {
  id: string;
  name?: string | null;
  email?: string;
  address?: { city?: string | null };
}

export function displayName(user: User): string {
  // TODO
  return '';
}

export function retryCount(settings: { retries?: number }): number {
  // TODO: default 3, but 0 is a valid setting
  return 3;
}

export function findCity(users: Map<string, User>, id: string): string {
  // TODO: the return type should admit that the city may be missing
  return '';
}

export function parseOptionalInt(raw: string | undefined): number | undefined {
  // TODO
  return undefined;
}
