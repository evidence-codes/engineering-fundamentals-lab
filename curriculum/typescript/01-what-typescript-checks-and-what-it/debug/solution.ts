export interface Config {
  retries: number;
  delayMs: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function toNumber(value: unknown, field: string): number {
  const n = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (typeof n !== 'number' || !Number.isFinite(n)) throw new TypeError(`${field} must be a number`);
  return n;
}

export function loadConfig(text: string): Config {
  const parsed: unknown = JSON.parse(text);
  if (!isRecord(parsed)) throw new TypeError('config must be an object');
  const retries = toNumber(parsed.retries, 'retries');
  const delayMs = toNumber(parsed.delayMs, 'delayMs');
  if (!Number.isInteger(retries) || retries < 0) throw new TypeError('retries must be a non-negative integer');
  if (delayMs <= 0) throw new TypeError('delayMs must be positive');
  return { retries, delayMs };
}

export function computeBackoff(config: Config, attempt: number): number {
  return config.delayMs * 2 ** attempt;
}
