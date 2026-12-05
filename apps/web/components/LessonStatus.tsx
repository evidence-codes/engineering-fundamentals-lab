'use client';
import { useProgress } from '@/lib/local-progress-store';

export default function LessonStatus({ lessonId, exerciseIds }: { lessonId: string; exerciseIds: string[] }) {
  const progress = useProgress();
  if (progress.lessons[lessonId]?.completedAt) return <span className="badge ok">Complete</span>;
  const passed = exerciseIds.filter(id => progress.exercises[id]?.passedAt).length;
  const started = passed > 0 || exerciseIds.some(id => (progress.exercises[id]?.attempts ?? 0) > 0);
  return started ? <span className="badge warn">{passed}/{exerciseIds.length} exercises</span> : <span className="badge">Not started</span>;
}
