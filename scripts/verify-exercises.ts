/**
 * End-to-end exercise verification through the real sandbox images.
 *
 * For every registered exercise:
 *   - the reference solution must produce status "passed" with every hidden test passing;
 *   - the starter code must NOT pass (a starter that already passes is not an exercise).
 *
 * Usage: npm run verify:exercises -- [filter] [--concurrency=N] [--solutions-only]
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { PublicCurriculum, RunResult } from '../packages/shared/src/index.ts';
import { executeExercise } from '../apps/runner/src/execute.ts';
import { loadRegistry } from '../apps/runner/src/registry.ts';
import { exerciseFingerprint, loadVerificationRecord, saveVerificationRecord } from './curriculum/verification.ts';

const ROOT = resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const filter = args.find(a => !a.startsWith('--'));
const concurrency = Number(args.find(a => a.startsWith('--concurrency='))?.split('=')[1] ?? 3);
const solutionsOnly = args.includes('--solutions-only');

const registry = loadRegistry(join(ROOT, 'apps/runner/generated/registry.json'));
const curriculum = JSON.parse(readFileSync(join(ROOT, 'apps/web/generated/curriculum.json'), 'utf8')) as PublicCurriculum;
const solutions = JSON.parse(readFileSync(join(ROOT, 'apps/web/generated/solutions.json'), 'utf8')) as Record<string, { code: string }>;
const starters = new Map(curriculum.lessons.flatMap(l => l.exercises).map(e => [e.id, e.starter]));

const ids = Object.keys(registry.exercises).filter(id => !filter || id.includes(filter)).sort();
type Job = { id: string; variant: 'solution' | 'starter' };
const jobs: Job[] = ids.flatMap(id => solutionsOnly ? [{ id, variant: 'solution' as const }] : [{ id, variant: 'solution' as const }, { id, variant: 'starter' as const }]);
const failures: string[] = [];
const report: Record<string, { solution?: string; starter?: string; tests: number; ms: number; solutionOk?: boolean; starterOk?: boolean }> = {};
let done = 0;

function describe(result: RunResult): string {
  const failed = result.tests.filter(t => !t.passed).map(t => `    ✗ ${t.name}: ${(t.message ?? '').split('\n').slice(0, 4).join(' | ')}`);
  const diags = result.diagnostics.slice(0, 5).map(d => `    ${d.file}:${d.line}:${d.column} ${d.message}`);
  return [`  status=${result.status} — ${result.summary}`, ...failed, ...diags, ...(failed.length || diags.length ? [] : [result.output.split('\n').slice(-15).join('\n')])].join('\n');
}

async function work(job: Job) {
  const exercise = registry.exercises[job.id];
  const code = job.variant === 'solution' ? solutions[job.id]?.code : starters.get(job.id);
  if (code === undefined) { failures.push(`${job.id} [${job.variant}]: missing source`); return; }
  const result = await executeExercise(exercise, code);
  const entry = (report[job.id] ??= { tests: 0, ms: 0 });
  entry[job.variant] = result.status;
  entry.ms += result.durationMs;
  done += 1;
  if (job.variant === 'solution') {
    entry.tests = result.tests.length;
    const ok = result.status === 'passed' && result.tests.length > 0 && result.tests.every(t => t.passed);
    entry.solutionOk = ok;
    if (!ok) failures.push(`${job.id} [solution] should pass\n${describe(result)}`);
    console.log(`${ok ? '✓' : '✗'} ${job.id} solution ${result.status} (${result.tests.length} tests, ${result.durationMs}ms) [${done}/${jobs.length}]`);
  } else {
    const ok = result.status !== 'passed' && result.status !== 'error';
    entry.starterOk = ok;
    if (!ok) failures.push(`${job.id} [starter] must not pass (got ${result.status})\n${describe(result)}`);
    console.log(`${ok ? '✓' : '✗'} ${job.id} starter ${result.status} (${result.durationMs}ms) [${done}/${jobs.length}]`);
  }
}

const queue = [...jobs];
await Promise.all(Array.from({ length: concurrency }, async () => { while (queue.length) await work(queue.shift()!); }));

// Record exercises proven correct in this run (solution passes AND starter fails).
if (!solutionsOnly) {
  const record = loadVerificationRecord();
  const now = new Date().toISOString();
  for (const id of ids) {
    const entry = report[id];
    const exercise = registry.exercises[id];
    if (entry?.solutionOk && entry.starterOk) {
      record[id] = {
        fingerprint: exerciseFingerprint({ starter: starters.get(id)!, solution: solutions[id].code, tests: Object.values(exercise.testFiles).join('\n'), crates: exercise.crates }),
        verifiedAt: now, tests: entry.tests,
      };
    } else {
      delete record[id];
    }
  }
  // Drop records for exercises that no longer exist.
  for (const id of Object.keys(record)) if (!registry.exercises[id] && !filter) delete record[id];
  saveVerificationRecord(record);
}

mkdirSync(join(ROOT, '.verify'), { recursive: true });
writeFileSync(join(ROOT, '.verify/report.json'), JSON.stringify({ at: new Date().toISOString(), exercises: report, failures }, null, 2));
console.log(`\n${ids.length} exercises, ${jobs.length} runs, ${failures.length} failure(s).`);
if (failures.length) {
  console.error('\nFailures:\n' + failures.join('\n\n'));
  process.exit(1);
}
