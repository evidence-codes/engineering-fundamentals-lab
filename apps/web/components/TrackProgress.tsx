'use client';
import { useProgress } from '@/lib/local-progress-store';

export default function TrackProgress({ lessons }: { lessons: { id: string; exerciseIds: string[] }[] }) {
  const progress = useProgress();
  const exercises = lessons.flatMap(l => l.exerciseIds);
  const passed = exercises.filter(id => progress.exercises[id]?.passedAt).length;
  const completed = lessons.filter(l => progress.lessons[l.id]?.completedAt).length;
  const pct = exercises.length ? Math.round((passed / exercises.length) * 100) : 0;
  return (
    <div className="progress" aria-label={`${passed} of ${exercises.length} exercises passed`}>
      <div className="bar"><span style={{ width: `${pct}%` }} /></div>
      <span className="small muted">{completed} lessons complete · {passed}/{exercises.length} exercises passed</span>
    </div>
  );
}
