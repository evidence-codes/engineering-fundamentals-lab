'use client';
import Link from 'next/link';
import { useProgress } from '@/lib/local-progress-store';
import type { LessonIndexEntry } from '@/lib/curriculum';

/**
 * Daily-learning entry point: the first incomplete written lesson, following the recommended
 * track order (TypeScript → Go → Rust → NestJS) and lesson order within each track.
 */
export default function RecommendedNext({ lessons, trackNames }: { lessons: LessonIndexEntry[]; trackNames: Record<string, string> }) {
  const progress = useProgress();
  const next = lessons.find(lesson => !progress.lessons[lesson.id]?.completedAt);
  if (!next) return <section className="panel"><h2>Every written lesson is complete</h2><p className="muted">Keep up with your reviews while new lessons are written.</p></section>;
  const started = next.exerciseIds.some(id => (progress.exercises[id]?.attempts ?? 0) > 0);
  return (
    <section className="panel recommended">
      <p className="eyebrow">{started ? 'Continue where you left off' : 'Recommended next'}</p>
      <h2><Link href={`/lessons/${next.id}`}>{trackNames[next.track]} {String(next.number).padStart(2, '0')}: {next.title} →</Link></h2>
      <p className="muted small">Recommended order: TypeScript, then Go, then Rust, then NestJS. You can open any written lesson at any time.</p>
    </section>
  );
}
