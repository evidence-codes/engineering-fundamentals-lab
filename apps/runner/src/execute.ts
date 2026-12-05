import { LIMITS, type RegistryExercise, type RunResult, type RunnerRegistry } from '@efl/shared';
import { truncateForDisplay } from './capture.ts';
import { parseRun, planRun } from './languages.ts';
import { lookup } from './registry.ts';
import { runInSandbox, type SandboxResult } from './sandbox.ts';

export class RequestError extends Error {
  constructor(message: string, readonly code: 'invalid_request' | 'unknown_exercise') { super(message); }
}

const DISPLAY_LIMIT = 24 * 1024;

/** Validate an untrusted request body and return the exercise and learner source. */
export function validateRunRequest(registry: RunnerRegistry, body: unknown): { exercise: RegistryExercise; code: string } {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new RequestError('Request body must be a JSON object.', 'invalid_request');
  const { exerciseId, files, ...rest } = body as Record<string, unknown>;
  if (Object.keys(rest).length) throw new RequestError(`Unexpected fields: ${Object.keys(rest).join(', ')}.`, 'invalid_request');
  const exercise = lookup(registry, exerciseId);
  if (!exercise) throw new RequestError('Unknown exercise ID.', 'unknown_exercise');
  if (!files || typeof files !== 'object' || Array.isArray(files)) throw new RequestError('files must be an object.', 'invalid_request');
  const names = Object.keys(files);
  if (names.length !== 1 || names[0] !== exercise.editableFile) throw new RequestError(`This exercise accepts exactly one file: ${exercise.editableFile}.`, 'invalid_request');
  const code = (files as Record<string, unknown>)[exercise.editableFile];
  if (typeof code !== 'string') throw new RequestError('File contents must be a string.', 'invalid_request');
  if (Buffer.byteLength(code) > LIMITS.maxFileBytes) throw new RequestError(`File exceeds ${LIMITS.maxFileBytes} bytes.`, 'invalid_request');
  if (code.includes('\0')) throw new RequestError('File contains NUL bytes.', 'invalid_request');
  return { exercise, code };
}

export type SandboxRunner = typeof runInSandbox;

export async function executeExercise(exercise: RegistryExercise, code: string, sandbox: SandboxRunner = runInSandbox): Promise<RunResult> {
  const plan = planRun(exercise, code);
  const raw: SandboxResult = await sandbox({ ...plan, timeoutMs: exercise.limits.timeoutMs, memoryMb: exercise.limits.memoryMb });
  return interpret(exercise, code, raw);
}

export function interpret(exercise: RegistryExercise, code: string, raw: SandboxResult): RunResult {
  const base = { exerciseId: exercise.id, durationMs: raw.durationMs };
  if (raw.infrastructureError) {
    return { ...base, status: 'error', summary: 'The execution sandbox is unavailable.', tests: [], diagnostics: [], output: raw.infrastructureError, outputTruncated: false };
  }
  const parsed = parseRun(exercise, code, raw.stdout, raw.stderr);
  const shown = truncateForDisplay(parsed.display, DISPLAY_LIMIT);
  const common = { ...base, diagnostics: parsed.diagnostics, output: shown.text, outputTruncated: shown.truncated };

  if (raw.timedOut) {
    return { ...common, status: 'timeout', tests: parsed.tests, summary: `Execution exceeded the ${Math.round(exercise.limits.timeoutMs / 1000)}s time limit. Look for an infinite loop, a blocked channel, or a deadlock.` };
  }
  if (raw.outputLimitExceeded) {
    return { ...common, status: 'failed', tests: parsed.tests, summary: 'Your program produced too much output and was stopped. Check for a print statement inside a loop.' };
  }
  const killed = /signal: killed|^Killed$|SIGKILL|out of memory|memory allocation of \d+ bytes failed/m.test(`${raw.stdout}\n${raw.stderr}`);
  if (raw.exitCode === 137 || (killed && !parsed.tests.some(t => t.passed))) {
    return { ...common, status: 'failed', tests: parsed.tests, summary: `The program was killed, most likely for exceeding the ${exercise.limits.memoryMb} MB memory limit.` };
  }
  if (parsed.compileFailed) {
    const count = parsed.diagnostics.filter(d => d.severity === 'error').length;
    const plural = count === 1 ? '' : 's';
    // `go test` runs a subset of `go vet` before the tests; its findings appear under a "# [package]" header.
    const vet = exercise.language === 'go' && /^# \[[^\]]+\]$/m.test(parsed.display);
    const contracts = parsed.diagnostics.filter(d => d.severity === 'error' && d.message.startsWith('Type contract not met')).length;
    const summary = vet
      ? `go vet reported ${count || 'a'} problem${plural}; go test does not run the tests until ${count === 1 || !count ? 'it is' : 'they are'} fixed.`
      : contracts > 0 && contracts === count
        ? `Your code compiles, but ${count} compile-time type contract${plural} ${count === 1 ? 'is' : 'are'} not met, so the tests did not run. See Problems.`
        : count ? `Compilation failed with ${count} error${plural}.` : 'Compilation failed. See the output for details.';
    return { ...common, status: 'compile_error', tests: [], summary };
  }
  if (parsed.tests.length === 0) {
    return { ...common, status: 'failed', tests: [], summary: 'No test results were produced. The program may have crashed or exited before the tests ran.' };
  }
  const failed = parsed.tests.filter(t => !t.passed).length;
  const reported = new Set(parsed.tests.map(t => t.name));
  const missing = exercise.testNames.filter(name => !reported.has(name)).length;
  const total = Math.max(exercise.testNames.length, parsed.tests.length);
  if (missing > 0) {
    // Never report a pass for a partial run (e.g. a panic or os.Exit stopped the test process).
    return {
      ...common, status: 'failed', tests: parsed.tests,
      summary: `${failed ? `${failed} of ${total} tests failed and ` : ''}${missing} of ${total} did not run: the test process stopped early. Look for a panic, a crash or an exit call in the output.`,
    };
  }
  if (failed === 0 && raw.exitCode === 0) {
    return { ...common, status: 'passed', tests: parsed.tests, summary: `All ${parsed.tests.length} tests passed.` };
  }
  if (failed === 0) {
    return { ...common, status: 'failed', tests: parsed.tests, summary: 'The tests reported success but the process exited with an error. Check the output.' };
  }
  return { ...common, status: 'failed', tests: parsed.tests, summary: `${failed} of ${parsed.tests.length} tests failed.` };
}
