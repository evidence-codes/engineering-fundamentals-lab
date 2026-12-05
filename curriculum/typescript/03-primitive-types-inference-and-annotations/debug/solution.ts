export type Status = 'idle' | 'busy';

export function parsePort(raw: string): number {
  const port = Number(raw.trim());
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new RangeError(`invalid port: ${raw}`);
  }
  return port;
}

export function averageLatency(samples: string[]): number {
  if (samples.length === 0) return 0;
  let sum = 0;
  for (const sample of samples) {
    sum += Number(sample);
  }
  return sum / samples.length;
}

export function initialStatus(): Status {
  const status = 'idle';
  return status;
}
