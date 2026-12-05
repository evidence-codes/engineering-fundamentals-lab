import Link from 'next/link';
import { RECOMMENDED_TRACK_ORDER, getTracks, lessonIndex } from '@/lib/curriculum';
import RecommendedNext from '@/components/RecommendedNext';
import TrackProgress from '@/components/TrackProgress';
import DueReviewsBanner from '@/components/DueReviewsBanner';

export default function Home() {
  const tracks = getTracks();
  const index = lessonIndex();
  const ordered = RECOMMENDED_TRACK_ORDER.flatMap(id => index.filter(lesson => lesson.track === id));
  const trackNames = Object.fromEntries(tracks.map(track => [track.id, track.name]));
  return (
    <main className="page">
      <section className="hero">
        <h1>Build engineering skill you can use without a safety net.</h1>
        <p>
          Every lesson pairs a written explanation with exercises you solve in a real browser IDE. Your code is compiled and
          tested in an isolated sandbox against hidden tests. Hints are progressive, the reference solution unlocks only after
          a genuine attempt, and completed lessons come back as spaced review.
        </p>
        <ol className="loop">
          <li><b>Read</b> the explanation and worked example</li>
          <li><b>Predict</b> before running traces</li>
          <li><b>Solve</b> the challenge independently</li>
          <li><b>Debug</b> deliberately broken code</li>
          <li><b>Explain</b> it back and <b>review</b> later</li>
        </ol>
      </section>
      <RecommendedNext lessons={ordered} trackNames={trackNames} />
      <DueReviewsBanner lessons={index} />
      <section className="track-grid" aria-label="Tracks">
        {RECOMMENDED_TRACK_ORDER.map(id => tracks.find(t => t.id === id)!).map(track => (
          <Link key={track.id} href={`/tracks/${track.id}`} className="track-card" style={{ '--accent': track.color } as React.CSSProperties}>
            <div className="track-card-head"><span className="dot" />{track.name}</div>
            <p>{track.description}</p>
            <div className="track-card-meta">{track.writtenLessonCount} of {track.plannedLessonCount} lessons written · {track.runnerVerifiedLessonCount} runner-verified · {track.publishedLessonCount} published</div>
            <TrackProgress lessons={index.filter(l => l.track === track.id)} />
          </Link>
        ))}
      </section>
    </main>
  );
}
