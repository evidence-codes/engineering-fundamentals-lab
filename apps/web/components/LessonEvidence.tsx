'use client';
import { useProgress } from '@/lib/local-progress-store';
import { lessonEvidence, type LessonShape } from '@/lib/progress';

/** Evidence of learning for one lesson. Only recorded facts — no invented mastery score. */
export default function LessonEvidence({ shape }: { shape: LessonShape }) {
  const progress = useProgress();
  const evidence = lessonEvidence(progress, shape);
  const completedAt = progress.lessons[shape.id]?.completedAt;
  const row = (done: boolean, label: string, detail: string) => (
    <li className={done ? 'done' : ''}><span className="mark" aria-hidden>{done ? '✓' : '○'}</span> {label} <span className="muted">{detail}</span></li>
  );
  return (
    <section className="panel evidence" id="evidence">
      <h2>Your evidence for this lesson</h2>
      <p className="muted small">A lesson completes when every item below is done. This is a record of what you did, saved on this device, not a score.</p>
      <ul className="checklist">
        {row(evidence.exercisesPassed === evidence.exercisesTotal, 'IDE exercises passed', `${evidence.exercisesPassed}/${evidence.exercisesTotal}`)}
        {row(evidence.predictionsCommitted === evidence.tracesTotal, 'Trace predictions committed before reveal', `${evidence.predictionsCommitted}/${evidence.tracesTotal}`)}
        {row(evidence.explainBackAnswered === evidence.explainBackTotal, 'Explain-back questions answered', `${evidence.explainBackAnswered}/${evidence.explainBackTotal}`)}
      </ul>
      <dl className="facts">
        <div><dt>Solved without help</dt><dd>{evidence.independentlySolved}/{evidence.exercisesTotal}</dd></div>
        <div><dt>Test runs</dt><dd>{evidence.attempts}</dd></div>
        <div><dt>Hints opened</dt><dd>{evidence.hintsUsed}</dd></div>
        <div><dt>Solutions viewed before passing</dt><dd>{evidence.solutionsViewedBeforePass}</dd></div>
        <div><dt>Reviews done</dt><dd>{evidence.reviewsDone}</dd></div>
      </dl>
      {completedAt && <p className="badge ok">Completed {new Date(completedAt).toLocaleDateString()}</p>}
    </section>
  );
}
