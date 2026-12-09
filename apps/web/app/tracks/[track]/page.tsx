import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTrack, getTracks, lessonIndex } from '@/lib/curriculum';
import LessonStatus from '@/components/LessonStatus';
import ReleaseBadge, { RELEASE_DESCRIPTION, RELEASE_LABEL } from '@/components/ReleaseBadge';
import type { ReleaseState } from '@efl/shared';

export function generateStaticParams() { return getTracks().map(track => ({ track: track.id })); }

export async function generateMetadata({ params }: { params: Promise<{ track: string }> }): Promise<Metadata> {
  const track = getTrack((await params).track);
  return { title: track ? `${track.name} track` : 'Track' };
}

export default async function TrackPage({ params }: { params: Promise<{ track: string }> }) {
  const track = getTrack((await params).track);
  if (!track) notFound();
  const index = lessonIndex(track.id);
  const units = [...new Set(track.roadmap.map(entry => entry.unit))];
  return (
    <main className="page narrow" style={{ '--accent': track.color } as React.CSSProperties}>
      <p className="eyebrow">Track</p>
      <h1>{track.name}</h1>
      <p className="lead">{track.description}</p>
      <section className="callout audience"><h2>Who this track is for</h2><p>{track.audience}</p></section>
      <p className="muted">
        {track.writtenLessonCount} of {track.plannedLessonCount} planned lessons are written and connected to the IDE; {track.runnerVerifiedLessonCount} have every exercise verified in the sandbox runner; {track.publishedLessonCount} are published (reviewed by a person and runner-verified).
        Outlined lessons are listed so you can see where the track is going; they are not clickable.
      </p>
      <details className="small legend">
        <summary>What the release states mean</summary>
        <dl>{(['outlined', 'draft', 'ide-connected', 'runner-verified', 'reviewed', 'published'] as ReleaseState[]).map(state => <div key={state}><dt>{RELEASE_LABEL[state]}</dt><dd>{RELEASE_DESCRIPTION[state]}</dd></div>)}</dl>
      </details>
      {units.map((unit, unitIndex) => (
        <section key={unit} className="unit">
          <h2>Unit {unitIndex + 1} — {unit}</h2>
          <ol className="roadmap">
            {track.roadmap.filter(entry => entry.unit === unit).map(entry => {
              const lesson = index.find(item => item.id === entry.lessonId);
              return (
                <li key={entry.slug} className={lesson ? 'published' : 'planned'}>
                  <span className="num">{String(entry.number).padStart(2, '0')}</span>
                  {lesson ? <Link href={`/lessons/${lesson.id}`}>{entry.title}</Link> : <span>{entry.title}</span>}
                  <ReleaseBadge state={entry.state} />
                  {lesson && <LessonStatus lessonId={lesson.id} exerciseIds={lesson.exerciseIds} />}
                </li>
              );
            })}
          </ol>
        </section>
      ))}
      <section className="callout"><h2>Completion standard</h2><p>{track.completionStandard}</p></section>
    </main>
  );
}
