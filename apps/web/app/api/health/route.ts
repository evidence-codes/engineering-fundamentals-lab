import { NextResponse } from 'next/server';
import { runnerConfig } from '@/lib/server-config';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const { url } = runnerConfig();
    const response = await fetch(`${url}/health`, { signal: AbortSignal.timeout(3_000), cache: 'no-store' });
    const runner = await response.json() as { status: string; exercises: number; active: number; queued: number };
    return NextResponse.json({ web: 'ok', runner: runner.status, exercises: runner.exercises, active: runner.active, queued: runner.queued });
  } catch (cause) {
    return NextResponse.json({ web: 'ok', runner: 'unavailable', detail: (cause as Error).message }, { status: 503 });
  }
}
