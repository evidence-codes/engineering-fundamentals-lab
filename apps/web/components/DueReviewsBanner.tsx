'use client';
import Link from 'next/link';
import type { ReviewWhen } from '@efl/shared';
import { useProgress } from '@/lib/local-progress-store';
import { reviewSchedule } from '@/lib/progress';

export default function DueReviewsBanner({ lessons }: { lessons: { id: string; review: { when: ReviewWhen; task: string }[] }[] }) {
  const progress = useProgress();
  const due = reviewSchedule(progress, lessons).filter(item => !item.done && item.dueAt <= Date.now()).length;
  if (!due) return null;
  return <Link href="/review" className="banner">{due} review task{due === 1 ? '' : 's'} due — retrieval practice is how today&apos;s learning survives next month →</Link>;
}
