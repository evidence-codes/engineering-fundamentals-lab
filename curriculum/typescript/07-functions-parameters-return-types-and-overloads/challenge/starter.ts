export type Env = Record<string, string | undefined>;

export function retry(task: () => number, attempts: number, onFailure?: unknown): number {
  return task();
}

export function readSetting(env: Env, key: string, fallback?: unknown): unknown {
  return env[key];
}

export function fail(message: string) {
  console.error(message);
}

export function parsePort(text: string): number {
  return Number(text);
}
