import type { Language, TrackId } from './protocol.ts';

/** Public (browser-safe) curriculum shapes. Never contains hidden tests or solutions. */
export type ExerciseKind = 'guided' | 'challenge' | 'debug';

/**
 * Release states from docs/curriculum-architecture.md. A lesson is only "published" when it has
 * been reviewed AND every exercise is IDE-connected AND runner-verified.
 */
export type AuthoringStatus = 'draft' | 'reviewed';
export type ReleaseState = 'outlined' | 'draft' | 'ide-connected' | 'runner-verified' | 'reviewed' | 'published';

export interface LessonRelease {
  authoring: AuthoringStatus;
  ideConnected: boolean;
  runnerVerified: boolean;
  state: ReleaseState;
}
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
  /** True when the verifier recorded this exact starter/solution/test content as passing/failing correctly. */
  runnerVerified: boolean;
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
  /** Diagnostic questions answered before reading. */
  recall: string[];
  release: LessonRelease;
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
  /** Present when the lesson has been written and is IDE-connected. */
  lessonId?: string;
  state: ReleaseState;
}

export interface PublicTrack {
  id: TrackId;
  name: string;
  description: string;
  /** Who the track is written for and what it assumes you already know. */
  audience: string;
  color: string;
  language: Language;
  completionStandard: string;
  roadmap: RoadmapEntry[];
  plannedLessonCount: number;
  /** Lessons with content and IDE exercises (any state beyond outlined). */
  writtenLessonCount: number;
  runnerVerifiedLessonCount: number;
  publishedLessonCount: number;
}

export interface ReferenceSolution {
  code: string;
  /** Explanation, trade-offs and alternatives (Markdown). */
  notes: string;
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
  /** Every test the hidden files define. A run passes only if all of them ran and passed. */
  testNames: string[];
  crates: string[];
  limits: { timeoutMs: number; memoryMb: number };
}

export interface RunnerRegistry {
  generatedAt: string;
  exercises: Record<string, RegistryExercise>;
}
