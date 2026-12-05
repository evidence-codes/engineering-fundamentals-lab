import 'server-only';
import type { PublicCurriculum, PublicExercise, PublicLesson, PublicTrack, TrackId } from '@efl/shared';
import data from '../generated/curriculum.json';

const curriculum = data as unknown as PublicCurriculum;
const lessonsById = new Map(curriculum.lessons.map(lesson => [lesson.id, lesson]));
const exercisesById = new Map(curriculum.lessons.flatMap(lesson => lesson.exercises.map(exercise => [exercise.id, exercise] as const)));

export function getTracks(): PublicTrack[] { return curriculum.tracks; }
export function getTrack(id: string): PublicTrack | undefined { return curriculum.tracks.find(track => track.id === id); }
export function getLesson(id: string): PublicLesson | undefined { return lessonsById.get(id); }
export function getExercise(id: string): PublicExercise | undefined { return exercisesById.get(id); }
export function getLessons(track: TrackId): PublicLesson[] { return curriculum.lessons.filter(lesson => lesson.track === track); }
export function allLessons(): PublicLesson[] { return curriculum.lessons; }
export function allExercises(): PublicExercise[] { return [...exercisesById.values()]; }

/** Light-weight index used by client components for progress summaries and navigation. */
export interface LessonIndexEntry { id: string; track: TrackId; number: number; title: string; exerciseIds: string[]; traceCount: number; explainBackCount: number; review: PublicLesson['review']; state: PublicLesson['release']['state'] }
export function lessonIndex(track?: TrackId): LessonIndexEntry[] {
  return curriculum.lessons
    .filter(lesson => !track || lesson.track === track)
    .map(lesson => ({ id: lesson.id, track: lesson.track, number: lesson.number, title: lesson.title, exerciseIds: lesson.exercises.map(e => e.id), traceCount: lesson.trace.length, explainBackCount: lesson.explainBack.length, review: lesson.review, state: lesson.release.state }));
}

export function neighbours(lesson: PublicLesson): { previous?: PublicLesson; next?: PublicLesson } {
  const list = getLessons(lesson.track);
  const index = list.findIndex(item => item.id === lesson.id);
  return { previous: list[index - 1], next: list[index + 1] };
}

export function lessonShape(lesson: PublicLesson) {
  return { id: lesson.id, exerciseIds: lesson.exercises.map(e => e.id), traceCount: lesson.trace.length, explainBackCount: lesson.explainBack.length };
}

/** Recommended learning order from PROJECT_CONTEXT.md: TypeScript → Go → Rust → NestJS. */
export const RECOMMENDED_TRACK_ORDER: TrackId[] = ['typescript', 'go', 'rust', 'nestjs'];
