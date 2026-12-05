export type Status = 'idle' | 'busy';

export function parsePort(raw: string): number {
  let port = raw.trim();
  port = Number(port);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new RangeError(`invalid port: ${raw}`);
  }
  return port;
}

export function averageLatency(samples: string[]): number {
  let sum = 0;
  for (const sample of samples) {
    sum += sample;
  }
  return sum / samples.length;
}

export function initialStatus(): Status {
  let status = 'idle';
  return status;
}
