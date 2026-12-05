'use client';
import Link from 'next/link';
import type { ReviewWhen } from '@efl/shared';
import { progressStore, useProgress } from '@/lib/local-progress-store';
import { emptyLesson, reviewSchedule } from '@/lib/progress';
import Markdown from './Markdown';
import { WHEN_LABEL } from './ReviewTasks';

export default function ReviewQueue({ lessons }: { lessons: { id: string; title: string; review: { when: ReviewWhen; task: string }[] }[] }) {
  const progress = useProgress();
  const items = reviewSchedule(progress, lessons).filter(item => !item.done);
  const now = Date.now();
  const due = items.filter(item => item.dueAt <= now);
  const upcoming = items.filter(item => item.dueAt > now);
  const title = (id: string) => lessons.find(l => l.id === id)?.title ?? id;
  if (!items.length) return <p className="muted">Nothing scheduled. Complete every exercise in a lesson to schedule its reviews.</p>;
  return (
    <>
      <h2>Due now ({due.length})</h2>
      {due.length === 0 && <p className="muted">You are up to date.</p>}
      <ul className="review-list">
        {due.map(item => (
          <li key={`${item.lessonId}-${item.when}`}>
            <span className="badge">{WHEN_LABEL[item.when]}</span>
            <div><Link href={`/lessons/${item.lessonId}`}>{title(item.lessonId)}</Link><Markdown>{item.task}</Markdown></div>
            <button className="btn small" onClick={() => progressStore.update(state => { (state.lessons[item.lessonId] ??= emptyLesson()).reviewsDone[item.when] = new Date().toISOString(); })}>Mark reviewed</button>
          </li>
        ))}
      </ul>
      <h2>Upcoming ({upcoming.length})</h2>
      <ul className="review-list">
        {upcoming.map(item => (
          <li key={`${item.lessonId}-${item.when}`}>
            <span className="badge">{new Date(item.dueAt).toLocaleDateString()}</span>
            <div><Link href={`/lessons/${item.lessonId}`}>{title(item.lessonId)}</Link> — {WHEN_LABEL[item.when].toLowerCase()}</div>
          </li>
        ))}
      </ul>
    </>
  );
}
