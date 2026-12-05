import { createHmac, timingSafeEqual } from 'node:crypto';
import { LIMITS } from './protocol.ts';

export const SIGNATURE_HEADER = 'x-efl-signature';
export const TIMESTAMP_HEADER = 'x-efl-timestamp';
export const MIN_SECRET_LENGTH = 32;

export function assertUsableSecret(secret: string | undefined, name = 'RUNNER_SHARED_SECRET'): string {
  if (!secret || secret.length < MIN_SECRET_LENGTH) {
    throw new Error(`${name} must be set to a random value of at least ${MIN_SECRET_LENGTH} characters.`);
  }
  if (/replace-with/i.test(secret)) throw new Error(`${name} still contains the example placeholder value.`);
  return secret;
}

function mac(secret: string, timestamp: string, body: string): string {
  return createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex');
}

export function signBody(secret: string, body: string, now = Date.now()): Record<string, string> {
  const timestamp = String(now);
  return { [TIMESTAMP_HEADER]: timestamp, [SIGNATURE_HEADER]: mac(secret, timestamp, body) };
}

export type VerifyResult = { ok: true } | { ok: false; reason: string };

export function verifyBody(
  secret: string,
  body: string,
  timestamp: string | undefined,
  signature: string | undefined,
  now = Date.now(),
): VerifyResult {
  if (!timestamp || !signature) return { ok: false, reason: 'missing signature headers' };
  if (!/^\d{10,16}$/.test(timestamp)) return { ok: false, reason: 'malformed timestamp' };
  if (Math.abs(now - Number(timestamp)) > LIMITS.maxSignatureAgeMs) return { ok: false, reason: 'stale timestamp' };
  if (!/^[0-9a-f]{64}$/.test(signature)) return { ok: false, reason: 'malformed signature' };
  const expected = Buffer.from(mac(secret, timestamp, body), 'hex');
  const actual = Buffer.from(signature, 'hex');
  return timingSafeEqual(expected, actual) ? { ok: true } : { ok: false, reason: 'signature mismatch' };
}
