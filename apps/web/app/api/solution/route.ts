import { NextResponse, type NextRequest } from 'next/server';
import { verifyAttemptToken } from '@/lib/attempt-token';
import { getSolution } from '@/lib/solutions';
import { runnerConfig } from '@/lib/server-config';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({})) as { exerciseId?: unknown; token?: unknown };
  if (typeof body.exerciseId !== 'string') return NextResponse.json({ error: 'exerciseId is required.' }, { status: 400 });
  const solution = getSolution(body.exerciseId);
  if (!solution) return NextResponse.json({ error: 'Unknown exercise.' }, { status: 404 });
  let secret: string;
  try { secret = runnerConfig().secret; } catch { return NextResponse.json({ error: 'Server is not configured.' }, { status: 503 }); }
  if (!verifyAttemptToken(secret, body.exerciseId, body.token)) {
    return NextResponse.json({ error: 'Make a genuine attempt first: change the starter code and run the tests.' }, { status: 403 });
  }
  return NextResponse.json({ solution }, { headers: { 'cache-control': 'no-store' } });
}
