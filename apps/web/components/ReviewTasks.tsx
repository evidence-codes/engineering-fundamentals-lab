'use client';
import type { ReviewWhen } from '@efl/shared';
import { useProgress, progressStore } from '@/lib/local-progress-store';
import { REVIEW_OFFSET_MS, emptyLesson } from '@/lib/progress';
import Markdown from './Markdown';

export const WHEN_LABEL: Record<ReviewWhen, string> = { immediate: 'Right after completing', '1d': 'One day later', '7d': 'One week later', '30d': 'One month later' };

export default function ReviewTasks({ lessonId, review }: { lessonId: string; review: { when: ReviewWhen; task: string }[] }) {
  const progress = useProgress();
  const lesson = progress.lessons[lessonId];
  const completed = lesson?.completedAt ? Date.parse(lesson.completedAt) : undefined;
  return (
    <section>
      <h2>Retrieval and delayed review</h2>
      <p className="muted">{completed ? 'Scheduled from the time you completed this lesson.' : 'These are scheduled once the lesson is complete: every exercise passed, every trace predicted and every explain-back answered.'}</p>
      <ul className="review-list">
        {review.map(item => {
          const due = completed !== undefined ? completed + REVIEW_OFFSET_MS[item.when] : undefined;
          const done = lesson?.reviewsDone[item.when];
          const isDue = due !== undefined && due <= Date.now();
          return (
            <li key={item.when} className={done ? 'done' : ''}>
              <span className="badge">{WHEN_LABEL[item.when]}</span>
              <span className="review-task"><Markdown inline>{item.task}</Markdown></span>
              <span className="review-state">
                {done ? `Done ${new Date(done).toLocaleDateString()}` : due === undefined ? 'Not scheduled yet' : isDue ? (
                  <button className="btn small" onClick={() => progressStore.update(state => { (state.lessons[lessonId] ??= emptyLesson()).reviewsDone[item.when] = new Date().toISOString(); })}>Mark reviewed</button>
                ) : `Due ${new Date(due).toLocaleDateString()}`}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
