import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * curriculum/verification.json records, per exercise, the fingerprint of the exact content that
 * scripts/verify-exercises.ts last proved correct against the real sandbox (solution passes,
 * starter fails). Changing any starter, solution, test or harness version invalidates it.
 */
export const HARNESS_VERSION = 1;
const PATH = resolve(import.meta.dirname, '../../curriculum/verification.json');

export interface VerificationEntry { fingerprint: string; verifiedAt: string; tests: number }

export function exerciseFingerprint(parts: { starter: string; solution: string; tests: string; crates: string[] }): string {
  return createHash('sha256').update(JSON.stringify({ v: HARNESS_VERSION, ...parts })).digest('hex').slice(0, 32);
}

export function loadVerificationRecord(): Record<string, VerificationEntry> {
  if (!existsSync(PATH)) return {};
  return JSON.parse(readFileSync(PATH, 'utf8')) as Record<string, VerificationEntry>;
}

export function saveVerificationRecord(record: Record<string, VerificationEntry>) {
  const sorted = Object.fromEntries(Object.entries(record).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(PATH, `${JSON.stringify(sorted, null, 2)}\n`);
}
