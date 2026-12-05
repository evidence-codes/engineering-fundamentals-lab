import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { allLessons, getLesson, getTrack, neighbours } from '@/lib/curriculum';
import Markdown from '@/components/Markdown';
import TraceBlock from '@/components/TraceBlock';
import ExplainBack from '@/components/ExplainBack';
import ReviewTasks from '@/components/ReviewTasks';
import ExerciseStatus from '@/components/ExerciseStatus';

export function generateStaticParams() { return allLessons().map(lesson => ({ lessonId: lesson.id })); }

export async function generateMetadata({ params }: { params: Promise<{ lessonId: string }> }): Promise<Metadata> {
  const lesson = getLesson((await params).lessonId);
  return { title: lesson?.title ?? 'Lesson' };
}

const KIND_LABEL = { guided: 'Guided practice', challenge: 'Independent challenge', debug: 'Debugging exercise' } as const;

export default async function LessonPage({ params }: { params: Promise<{ lessonId: string }> }) {
  const lesson = getLesson((await params).lessonId);
  if (!lesson) notFound();
  const track = getTrack(lesson.track)!;
  const { previous, next } = neighbours(lesson);
  return (
    <main className="page narrow lesson" style={{ '--accent': track.color } as React.CSSProperties}>
      <nav className="crumbs" aria-label="Breadcrumb"><Link href={`/tracks/${track.id}`}>{track.name}</Link> / Unit: {lesson.unit} / Lesson {String(lesson.number).padStart(2, '0')}</nav>
      <h1>{lesson.title}</h1>
      <p className="muted">About {lesson.minutes} minutes · {lesson.exercises.length} IDE exercises</p>

      <section className="panel">
        <h2>Objectives</h2>
        <ul>{lesson.objectives.map(o => <li key={o}><Markdown inline>{o}</Markdown></li>)}</ul>
        {lesson.prerequisites.length > 0 && (
          <p className="muted">Prerequisites: {lesson.prerequisites.map((p, i) => <span key={p.id}>{i > 0 && ', '}<Link href={`/lessons/${p.id}`}>{p.title}</Link></span>)}</p>
        )}
      </section>

      <article className="prose"><Markdown>{lesson.body}</Markdown></article>

      <section>
        <h2>Trace before running</h2>
        <p className="muted">Write your prediction first. The explanation unlocks once you have committed to an answer.</p>
        {lesson.trace.map((trace, index) => <TraceBlock key={index} lessonId={lesson.id} index={index} trace={trace} />)}
      </section>

      <section>
        <h2>Exercises in the IDE</h2>
        <div className="exercise-cards">
          {lesson.exercises.map(exercise => (
            <Link key={exercise.id} href={`/ide/${exercise.id}`} className="exercise-card">
              <span className="eyebrow">{KIND_LABEL[exercise.kind]}</span>
              <strong>{exercise.title}</strong>
              <span className="muted small">{exercise.testNames.length} hidden tests · <code>{exercise.id}</code></span>
              <ExerciseStatus exerciseId={exercise.id} />
            </Link>
          ))}
        </div>
      </section>

      <ExplainBack lessonId={lesson.id} questions={lesson.explainBack} />
      <ReviewTasks lessonId={lesson.id} review={lesson.review} />

      <nav className="pager" aria-label="Lesson navigation">
        {previous ? <Link href={`/lessons/${previous.id}`}>← {previous.title}</Link> : <span />}
        {next ? <Link href={`/lessons/${next.id}`}>{next.title} →</Link> : <span />}
      </nav>
    </main>
  );
}
