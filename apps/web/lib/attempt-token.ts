import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * An attempt token proves the learner submitted a genuine attempt (code that differs from the
 * starter and reached the compiler/tests) for a specific exercise. Reference solutions are only
 * released in exchange for a valid token.
 */
const TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000;

function mac(secret: string, exerciseId: string, issuedAt: number): string {
  return createHmac('sha256', `attempt:${secret}`).update(`${exerciseId}.${issuedAt}`).digest('base64url');
}

export function issueAttemptToken(secret: string, exerciseId: string, now = Date.now()): string {
  return `${now}.${mac(secret, exerciseId, now)}`;
}

export function verifyAttemptToken(secret: string, exerciseId: string, token: unknown, now = Date.now()): boolean {
  if (typeof token !== 'string') return false;
  const match = /^(\d{10,16})\.([A-Za-z0-9_-]{43})$/.exec(token);
  if (!match) return false;
  const issuedAt = Number(match[1]);
  if (issuedAt > now + 60_000 || now - issuedAt > TOKEN_TTL_MS) return false;
  const expected = Buffer.from(mac(secret, exerciseId, issuedAt));
  const actual = Buffer.from(match[2]);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
