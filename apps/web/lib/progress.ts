import type { ReviewWhen, RunStatus } from '@efl/shared';

/**
 * Learner progress model. Stored locally today; the `ProgressStore` interface is the seam
 * for a server-backed implementation when accounts are added.
 */
export interface ExerciseProgress {
  attempts: number;
  lastStatus?: RunStatus;
  passedAt?: string;
  firstPassAttempt?: number;
  /** Highest hint level revealed before (or after) passing. */
  hintsRevealed: number;
  hintsBeforePass?: number;
  solutionViewedAt?: string;
  solutionViewedBeforePass?: boolean;
  attemptToken?: string;
  draft?: string;
}

export interface LessonProgress {
  completedAt?: string;
  predictions: Record<string, string>;
  revealed: Record<string, boolean>;
  explainBack: Record<string, string>;
  reviewsDone: Partial<Record<ReviewWhen, string>>;
}

export interface ProgressState {
  version: 1;
  exercises: Record<string, ExerciseProgress>;
  lessons: Record<string, LessonProgress>;
}

export interface ProgressStore {
  getSnapshot(): ProgressState;
  getServerSnapshot(): ProgressState;
  subscribe(listener: () => void): () => void;
  update(mutate: (state: ProgressState) => void): void;
  reset(): void;
}

export const EMPTY_PROGRESS: ProgressState = Object.freeze({ version: 1, exercises: {}, lessons: {} }) as ProgressState;

export function emptyLesson(): LessonProgress {
  return { predictions: {}, revealed: {}, explainBack: {}, reviewsDone: {} };
}
export function emptyExercise(): ExerciseProgress {
  return { attempts: 0, hintsRevealed: 0 };
}

export function migrate(raw: unknown): ProgressState {
  if (!raw || typeof raw !== 'object') return structuredClone(EMPTY_PROGRESS);
  const value = raw as Partial<ProgressState>;
  if (value.version !== 1 || typeof value.exercises !== 'object' || typeof value.lessons !== 'object') return structuredClone(EMPTY_PROGRESS);
  return { version: 1, exercises: value.exercises ?? {}, lessons: value.lessons ?? {} };
}

/** Pure state transitions, shared by every store implementation and unit-tested. */
export function recordRun(state: ProgressState, exerciseId: string, status: RunStatus, attemptToken: string | undefined, now: string) {
  const ex = (state.exercises[exerciseId] ??= emptyExercise());
  if (status !== 'error') ex.attempts += 1;
  ex.lastStatus = status;
  if (attemptToken) ex.attemptToken = attemptToken;
  if (status === 'passed' && !ex.passedAt) {
    ex.passedAt = now;
    ex.firstPassAttempt = ex.attempts;
    ex.hintsBeforePass = ex.hintsRevealed;
    ex.solutionViewedBeforePass = Boolean(ex.solutionViewedAt);
  }
}

/** What a lesson requires as evidence of completion (from docs/curriculum-architecture.md). */
export interface LessonShape { id: string; exerciseIds: string[]; traceCount: number; explainBackCount: number }

export const EXPLAIN_BACK_MIN_CHARS = 40;

export interface LessonEvidence {
  exercisesPassed: number;
  exercisesTotal: number;
  independentlySolved: number;
  predictionsCommitted: number;
  tracesTotal: number;
  explainBackAnswered: number;
  explainBackTotal: number;
  hintsUsed: number;
  solutionsViewedBeforePass: number;
  attempts: number;
  reviewsDone: number;
  complete: boolean;
}

export function lessonEvidence(state: ProgressState, lesson: LessonShape): LessonEvidence {
  const progress = state.lessons[lesson.id];
  const exercises = lesson.exerciseIds.map(id => state.exercises[id]);
  const exercisesPassed = exercises.filter(ex => ex?.passedAt).length;
  let predictionsCommitted = 0;
  for (let i = 0; i < lesson.traceCount; i++) if (progress?.revealed[i] && (progress.predictions[i] ?? '').trim()) predictionsCommitted++;
  let explainBackAnswered = 0;
  for (let i = 0; i < lesson.explainBackCount; i++) if ((progress?.explainBack[i] ?? '').trim().length >= EXPLAIN_BACK_MIN_CHARS) explainBackAnswered++;
  return {
    exercisesPassed,
    exercisesTotal: lesson.exerciseIds.length,
    independentlySolved: exercises.filter(ex => independentlySolved(ex)).length,
    predictionsCommitted,
    tracesTotal: lesson.traceCount,
    explainBackAnswered,
    explainBackTotal: lesson.explainBackCount,
    hintsUsed: exercises.reduce((sum, ex) => sum + (ex?.hintsRevealed ?? 0), 0),
    solutionsViewedBeforePass: exercises.filter(ex => ex?.solutionViewedBeforePass || (ex?.solutionViewedAt && !ex.passedAt)).length,
    attempts: exercises.reduce((sum, ex) => sum + (ex?.attempts ?? 0), 0),
    reviewsDone: Object.keys(progress?.reviewsDone ?? {}).length,
    complete: lesson.exerciseIds.length > 0 && exercisesPassed === lesson.exerciseIds.length
      && predictionsCommitted === lesson.traceCount && explainBackAnswered === lesson.explainBackCount,
  };
}

/**
 * Marks a lesson complete once all evidence is present: every IDE exercise passed, every
 * trace prediction committed before its explanation was revealed, every explain-back answered.
 */
export function completeLessonIfDone(state: ProgressState, lesson: LessonShape, now: string): boolean {
  const progress = (state.lessons[lesson.id] ??= emptyLesson());
  if (progress.completedAt) return false;
  if (!lessonEvidence(state, lesson).complete) return false;
  progress.completedAt = now;
  return true;
}

export const REVIEW_OFFSET_MS: Record<ReviewWhen, number> = { immediate: 0, '1d': 86_400_000, '7d': 7 * 86_400_000, '30d': 30 * 86_400_000 };

export interface DueReview { lessonId: string; when: ReviewWhen; task: string; dueAt: number; done: boolean }

export function reviewSchedule(
  state: ProgressState,
  lessons: { id: string; review: { when: ReviewWhen; task: string }[] }[],
): DueReview[] {
  const items: DueReview[] = [];
  for (const lesson of lessons) {
    const progress = state.lessons[lesson.id];
    if (!progress?.completedAt) continue;
    const completed = Date.parse(progress.completedAt);
    for (const review of lesson.review) {
      items.push({ lessonId: lesson.id, when: review.when, task: review.task, dueAt: completed + REVIEW_OFFSET_MS[review.when], done: Boolean(progress.reviewsDone[review.when]) });
    }
  }
  return items.sort((a, b) => a.dueAt - b.dueAt);
}

/** An exercise counts as independently solved when it passed without hints or the reference solution. */
export function independentlySolved(ex: ExerciseProgress | undefined): boolean {
  return Boolean(ex?.passedAt && !ex.hintsBeforePass && !ex.solutionViewedBeforePass);
}
