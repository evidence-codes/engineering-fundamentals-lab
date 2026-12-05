export interface Config {
  retries: number;
  delayMs: number;
}

export function loadConfig(text: string): Config {
  const parsed: Config = JSON.parse(text);
  return { retries: parsed.retries, delayMs: parsed.delayMs };
}

export function computeBackoff(config: Config, attempt: number): number {
  return config.delayMs * 2 ** attempt;
}
