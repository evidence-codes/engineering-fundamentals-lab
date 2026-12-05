import type { Metadata } from 'next';
import { lessonIndex } from '@/lib/curriculum';
import ReviewQueue from '@/components/ReviewQueue';

export const metadata: Metadata = { title: 'Review queue' };

export default function ReviewPage() {
  return (
    <main className="page narrow">
      <h1>Review queue</h1>
      <p className="lead">Retrieval tasks from lessons you have completed, scheduled at completion, one day, and one week later. Answer from memory first — then check against the lesson.</p>
      <ReviewQueue lessons={lessonIndex().map(l => ({ id: l.id, title: l.title, review: l.review }))} />
    </main>
  );
}
