import type { Language, TrackId } from './protocol.ts';

/** Public (browser-safe) curriculum shapes. Never contains hidden tests or solutions. */
export type ExerciseKind = 'guided' | 'challenge' | 'debug';
export type ReviewWhen = 'immediate' | '1d' | '7d' | '30d';

export interface PublicExercise {
  id: string;
  lessonId: string;
  track: TrackId;
  kind: ExerciseKind;
  title: string;
  language: Language;
  editableFile: string;
  instructions: string;
  hints: string[];
  starter: string;
  /** Names of the hidden tests (the test code itself stays on the runner). */
  testNames: string[];
  successFeedback: string;
}

export interface PublicLesson {
  id: string;
  track: TrackId;
  number: number;
  slug: string;
  title: string;
  unit: string;
  minutes: number;
  prerequisites: { id: string; title: string }[];
  objectives: string[];
  /** Lesson body in Markdown. */
  body: string;
  trace: { prompt: string; code: string; answer: string }[];
  explainBack: string[];
  review: { when: ReviewWhen; task: string }[];
  exercises: PublicExercise[];
}

export interface RoadmapEntry {
  number: number;
  slug: string;
  title: string;
  unit: string;
  /** Present when the lesson has been authored and verified. */
  lessonId?: string;
}

export interface PublicTrack {
  id: TrackId;
  name: string;
  description: string;
  color: string;
  language: Language;
  completionStandard: string;
  roadmap: RoadmapEntry[];
  plannedLessonCount: number;
  publishedLessonCount: number;
}

export interface PublicCurriculum {
  generatedAt: string;
  tracks: PublicTrack[];
  lessons: PublicLesson[];
}

/** Runner-only registry entry. */
export interface RegistryExercise {
  id: string;
  track: TrackId;
  language: Language;
  editableFile: string;
  /** Hidden test files keyed by filename. */
  testFiles: Record<string, string>;
  crates: string[];
  limits: { timeoutMs: number; memoryMb: number };
}

export interface RunnerRegistry {
  generatedAt: string;
  exercises: Record<string, RegistryExercise>;
}
