'use client';
import { useProgress } from '@/lib/local-progress-store';
import { independentlySolved } from '@/lib/progress';

export default function ExerciseStatus({ exerciseId }: { exerciseId: string }) {
  const ex = useProgress().exercises[exerciseId];
  if (!ex || ex.attempts === 0) return <span className="badge">Not attempted</span>;
  if (ex.passedAt) return <span className="badge ok">{independentlySolved(ex) ? 'Solved independently' : 'Passed with help'}</span>;
  return <span className="badge warn">{ex.attempts} attempt{ex.attempts === 1 ? '' : 's'}</span>;
}
