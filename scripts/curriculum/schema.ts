import { z } from 'zod';

export const TRACK_PREFIX = { typescript: 'ts', go: 'go', rust: 'rust', nestjs: 'nest' } as const;
export const TRACK_LANGUAGE = { typescript: 'typescript', go: 'go', rust: 'rust', nestjs: 'typescript' } as const;
export const EDITABLE_FILE = { go: 'solution.go', rust: 'solution.rs', typescript: 'solution.ts' } as const;
export const FILE_EXT = { go: 'go', rust: 'rs', typescript: 'ts' } as const;
export const HIDDEN_TEST_FILE = { go: 'hidden_test.go', rust: 'hidden_tests.rs', typescript: 'hidden.test.ts' } as const;
export const RUST_CRATES = ['tokio', 'serde', 'serde_json'] as const;

const nonEmpty = z.string().trim().min(1);

export const trackSchema = z.object({
  id: z.enum(['typescript', 'go', 'rust', 'nestjs']),
  name: nonEmpty,
  description: nonEmpty,
  /** Who the track is written for and what it assumes you already know. */
  audience: nonEmpty,
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  units: z.array(z.object({
    title: nonEmpty,
    lessons: z.array(z.object({ slug: z.string().regex(/^\d{2}-[a-z0-9-]+$/), title: nonEmpty })).min(1),
  })).min(1),
  completionStandard: nonEmpty,
});

export const lessonFrontmatterSchema = z.object({
  id: z.string().regex(/^(ts|go|rust|nest)-\d{2}$/),
  title: nonEmpty,
  minutes: z.number().int().min(10).max(240),
  prerequisites: z.array(z.string()).default([]),
  status: z.enum(['draft', 'reviewed']).default('draft'),
  reviewedBy: z.string().optional(),
}).refine(v => v.status !== 'reviewed' || Boolean(v.reviewedBy), { message: 'a reviewed lesson must name its reviewer (reviewedBy)' });

export const lessonStructuredSchema = z.object({
  objectives: z.array(nonEmpty).min(2),
  recall: z.array(nonEmpty).min(2),
  trace: z.array(z.object({
    prompt: nonEmpty,
    code: nonEmpty,
    answer: nonEmpty,
  })).min(1),
  explainBack: z.array(nonEmpty).min(2),
  review: z.array(z.object({
    when: z.enum(['immediate', '1d', '7d', '30d']),
    task: nonEmpty,
  })).min(2),
});

export const exerciseSchema = z.object({
  title: nonEmpty,
  kind: z.enum(['guided', 'challenge', 'debug']),
  crates: z.array(z.enum(RUST_CRATES)).default([]),
  limits: z.object({
    timeoutMs: z.number().int().min(2_000).max(60_000).optional(),
    memoryMb: z.number().int().min(64).max(1024).optional(),
  }).default({}),
});

export const exerciseBodySchema = z.object({
  instructions: nonEmpty,
  hints: z.array(nonEmpty).min(3).max(6),
  successFeedback: nonEmpty,
  solutionNotes: z.string().trim().min(200, 'solution notes must explain the solution, its trade-offs and alternatives'),
});

export type TrackFile = z.infer<typeof trackSchema>;
export type LessonFrontmatter = z.infer<typeof lessonFrontmatterSchema>;
export type ExerciseFile = z.infer<typeof exerciseSchema>;
