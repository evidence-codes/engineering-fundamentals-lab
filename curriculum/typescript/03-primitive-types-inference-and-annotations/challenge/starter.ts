export type RetryMode = string; // TODO: only 'fixed' or 'exponential'

export interface RetryPolicy {
  maxRetries: number;
  mode: RetryMode;
  delays: number[];
}

export function createRetryPolicy(maxRetries: number, mode: RetryMode): RetryPolicy {
  // TODO: validate maxRetries (integer 0..10) and compute the delays
  return { maxRetries, mode, delays: [] };
}

export function totalDelay(policy: RetryPolicy): number {
  // TODO
  return 0;
}

// TODO: DEFAULT_POLICY.mode should have type RetryMode, not string
export const DEFAULT_POLICY = { maxRetries: 3, mode: 'exponential', delays: [100, 200, 400] };
