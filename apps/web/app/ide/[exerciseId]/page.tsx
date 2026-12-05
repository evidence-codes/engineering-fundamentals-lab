import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { allExercises, lessonShape, getExercise, getLesson, getTrack, lessonIndex } from '@/lib/curriculum';
import Workbench from '@/components/Workbench';

export function generateStaticParams() { return allExercises().map(exercise => ({ exerciseId: exercise.id })); }

export async function generateMetadata({ params }: { params: Promise<{ exerciseId: string }> }): Promise<Metadata> {
  const exercise = getExercise((await params).exerciseId);
  return { title: exercise ? `${exercise.title} (IDE)` : 'IDE' };
}

export default async function IdePage({ params }: { params: Promise<{ exerciseId: string }> }) {
  const exercise = getExercise((await params).exerciseId);
  if (!exercise) notFound();
  const lesson = getLesson(exercise.lessonId)!;
  const track = getTrack(lesson.track)!;
  const nav = lessonIndex(track.id).map(entry => ({ id: entry.id, number: entry.number, title: entry.title, exerciseIds: entry.exerciseIds }));
  return (
    <Workbench
      exercise={exercise}
      lesson={{ id: lesson.id, title: lesson.title, number: lesson.number, release: lesson.release.state, shape: lessonShape(lesson), exercises: lesson.exercises.map(e => ({ id: e.id, title: e.title, kind: e.kind })) }}
      track={{ id: track.id, name: track.name, color: track.color }}
      nav={nav}
    />
  );
}
