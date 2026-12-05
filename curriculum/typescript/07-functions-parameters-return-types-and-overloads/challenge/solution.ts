export type Env = Record<string, string | undefined>;

export type OnFailure = (error: unknown, attempt: number) => void;

/** Calls `task` until it succeeds, at most `attempts` times. */
export function retry(task: () => number, attempts: number, onFailure?: OnFailure): number {
  if (!Number.isInteger(attempts) || attempts < 1) {
    throw new RangeError(`attempts must be a whole number of at least 1, got ${attempts}`);
  }
  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return task();
    } catch (error) {
      lastError = error;
      onFailure?.(error, attempt);
    }
  }
  throw lastError;
}

export function readSetting(env: Env, key: string): string | undefined;
export function readSetting(env: Env, key: string, fallback: string): string;
export function readSetting(env: Env, key: string, fallback: number): number;
export function readSetting(env: Env, key: string, fallback?: string | number): string | number | undefined {
  const raw = env[key];
  if (typeof fallback === 'number') {
    if (raw === undefined) return fallback;
    const value = Number(raw);
    if (raw.trim() === '' || !Number.isFinite(value)) {
      throw new TypeError(`setting ${key} must be a number, got "${raw}"`);
    }
    return value;
  }
  return raw ?? fallback;
}

export function fail(message: string): never {
  throw new Error(message);
}

export function parsePort(text: string): number {
  const port = Number(text);
  if (!/^\d+$/.test(text) || port < 1 || port > 65535) fail(`invalid port: "${text}"`);
  return port;
}
