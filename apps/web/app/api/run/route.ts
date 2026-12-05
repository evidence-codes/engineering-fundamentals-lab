import { createHash } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { LIMITS, signBody, type RunErrorBody, type RunResult } from '@efl/shared';
import { issueAttemptToken } from '@/lib/attempt-token';
import { getExercise } from '@/lib/curriculum';
import { SlidingWindowLimiter } from '@/lib/rate-limit';
import { runnerConfig } from '@/lib/server-config';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const limiter = new SlidingWindowLimiter(Number(process.env.RUN_RATE_PER_MINUTE || 20), 60_000);
const error = (status: number, body: RunErrorBody, headers?: Record<string, string>) => NextResponse.json(body, { status, headers });

function clientKey(request: NextRequest): string {
  // Only trust X-Forwarded-For when deployed behind a proxy that sets it (TRUST_PROXY=1).
  const forwarded = process.env.TRUST_PROXY === '1' ? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() : undefined;
  const address = forwarded || request.headers.get('x-real-ip') || 'local';
  return createHash('sha256').update(address).digest('hex').slice(0, 32);
}

export async function POST(request: NextRequest) {
  const length = Number(request.headers.get('content-length') || 0);
  if (length > LIMITS.maxBodyBytes) return error(413, { error: 'Submission is too large.', code: 'invalid_request' });

  let body: unknown;
  try { body = await request.json(); } catch { return error(400, { error: 'Body must be JSON.', code: 'invalid_request' }); }
  const { exerciseId, code } = (body ?? {}) as { exerciseId?: unknown; code?: unknown };
  if (typeof exerciseId !== 'string' || typeof code !== 'string') return error(400, { error: 'exerciseId and code are required strings.', code: 'invalid_request' });
  if (Buffer.byteLength(code) > LIMITS.maxFileBytes) return error(413, { error: `Code must be under ${LIMITS.maxFileBytes / 1024} KB.`, code: 'invalid_request' });
  const exercise = getExercise(exerciseId);
  if (!exercise) return error(404, { error: 'Unknown exercise.', code: 'unknown_exercise' });

  const key = clientKey(request);
  const verdict = limiter.check(key);
  if (!verdict.allowed) return error(429, { error: `Too many runs. Try again in ${verdict.retryAfterSeconds}s.`, code: 'rate_limited' }, { 'Retry-After': String(verdict.retryAfterSeconds) });

  let config: ReturnType<typeof runnerConfig>;
  try { config = runnerConfig(); } catch (cause) {
    return error(503, { error: `Runner is not configured: ${(cause as Error).message}`, code: 'runner_unavailable' });
  }

  const payload = JSON.stringify({ exerciseId, files: { [exercise.editableFile]: code } });
  let response: Response;
  try {
    response = await fetch(`${config.url}/run`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-efl-client': key, ...signBody(config.secret, payload) },
      body: payload,
      signal: AbortSignal.timeout(120_000),
      cache: 'no-store',
    });
  } catch {
    return error(503, { error: 'The exercise runner is not reachable. Start it with "npm run runner:dev".', code: 'runner_unavailable' });
  }
  const data = await response.json().catch(() => undefined) as RunResult | RunErrorBody | undefined;
  if (!response.ok || !data || 'error' in data) {
    return error(response.ok ? 502 : response.status, data && 'error' in data ? data : { error: 'Runner returned an invalid response.', code: 'internal' });
  }
  // A genuine attempt — changed code that reached the compiler or tests — unlocks the reference solution.
  const genuine = data.status !== 'error' && code.trim() !== exercise.starter.trim();
  return NextResponse.json({ result: data, attemptToken: genuine ? issueAttemptToken(config.secret, exerciseId) : undefined });
}
