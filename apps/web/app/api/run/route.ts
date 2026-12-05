import { NextRequest, NextResponse } from 'next/server';
import { exercises, type TrackId } from '@/lib/curriculum';

const RUNNER_URL = process.env.RUNNER_URL || 'http://localhost:4318';
const allowedTracks: TrackId[] = ['go', 'rust', 'typescript', 'nestjs'];

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { exerciseId, track, code } = body as { exerciseId?: string; track?: TrackId; code?: string };
    if (!track || !allowedTracks.includes(track) || typeof code !== 'string' || code.length > 40_000) {
      return NextResponse.json({ error: 'Invalid exercise request.' }, { status: 400 });
    }
    const exercise = exercises[track];
    if (!exercise || exercise.id !== exerciseId) return NextResponse.json({ error: 'Unknown exercise.' }, { status: 404 });
    const response = await fetch(`${RUNNER_URL}/run`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ exerciseId, track, code }), signal: AbortSignal.timeout(20_000),
    });
    return NextResponse.json(await response.json(), { status: response.status });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Runner request failed.';
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
