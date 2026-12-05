export type RetryMode = 'fixed' | 'exponential';

export interface RetryPolicy {
  maxRetries: number;
  mode: RetryMode;
  delays: number[];
}

const BASE_DELAY_MS = 100;
const MAX_RETRIES = 10;

export function createRetryPolicy(maxRetries: number, mode: RetryMode): RetryPolicy {
  if (!(Number.isInteger(maxRetries) && maxRetries >= 0 && maxRetries <= MAX_RETRIES)) {
    throw new RangeError(`maxRetries must be an integer from 0 to ${MAX_RETRIES}, got ${maxRetries}`);
  }
  const delays = Array.from({ length: maxRetries }, (_, attempt) =>
    mode === 'fixed' ? BASE_DELAY_MS : BASE_DELAY_MS * 2 ** attempt,
  );
  return { maxRetries, mode, delays };
}

export function totalDelay(policy: RetryPolicy): number {
  return policy.delays.reduce((sum, delay) => sum + delay, 0);
}

export const DEFAULT_POLICY: RetryPolicy = createRetryPolicy(3, 'exponential');
