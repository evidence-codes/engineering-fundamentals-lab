/**
 * Wire protocol between the web application and the execution runner.
 * The web application never sends test code; the runner looks up the
 * exercise in its own registry and only accepts learner-editable files.
 */

export type Language = 'go' | 'rust' | 'typescript';
export type TrackId = 'typescript' | 'go' | 'rust' | 'nestjs';

export interface RunRequest {
  exerciseId: string;
  /** Map of learner-editable filename -> contents. */
  files: Record<string, string>;
}

export type RunStatus =
  | 'passed'          // every test passed
  | 'failed'          // compiled and ran, at least one test failed
  | 'compile_error'   // compiler / type checker rejected the code
  | 'timeout'         // execution exceeded the exercise time limit
  | 'error';          // sandbox or harness failure (not the learner's fault)

export interface TestOutcome {
  name: string;
  passed: boolean;
  /** Assertion message or panic text for a failing test. */
  message?: string;
}

export interface Diagnostic {
  file: string;
  line: number;
  column: number;
  severity: 'error' | 'warning';
  message: string;
}

export interface RunResult {
  exerciseId: string;
  status: RunStatus;
  summary: string;
  tests: TestOutcome[];
  diagnostics: Diagnostic[];
  /** Combined compiler/test output, truncated to the output limit. */
  output: string;
  outputTruncated: boolean;
  durationMs: number;
}

export interface RunErrorBody {
  error: string;
  code: 'invalid_request' | 'unknown_exercise' | 'unauthorized' | 'busy' | 'rate_limited' | 'runner_unavailable' | 'internal';
}

export const LIMITS = {
  /** Maximum bytes for a single submitted file. */
  maxFileBytes: 64 * 1024,
  /** Maximum request body accepted by the runner. */
  maxBodyBytes: 200 * 1024,
  /** Maximum clock skew allowed for signed requests. */
  maxSignatureAgeMs: 60_000,
} as const;

export const EXERCISE_ID_PATTERN = /^(ts|go|rust|nest)-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/;
