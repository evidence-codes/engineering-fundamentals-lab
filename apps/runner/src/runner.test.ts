import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { signBody, type RegistryExercise, type RunnerRegistry } from '@efl/shared';
import { createTar } from './tar.ts';
import { parseGoBuildErrors, parseGoTestJson, parseNodeResults, parseRustDiagnostics, parseRustTestOutput, parseTscDiagnostics } from './parsers.ts';
import { RequestError, interpret, validateRunRequest } from './execute.ts';
import { ConcurrencyGate, RateLimiter } from './queue.ts';
import { buildServer } from './server.ts';
import { dockerFailure, sandboxArgs, type SandboxResult } from './sandbox.ts';
import { RESULTS_MARKER } from './languages.ts';

const goExercise: RegistryExercise = { id: 'go-01-challenge', track: 'go', language: 'go', editableFile: 'solution.go', testFiles: { 'hidden_test.go': 'package lab' }, testNames: ['TestA', 'TestB'], crates: [], limits: { timeoutMs: 5000, memoryMb: 256 } };
const registry: RunnerRegistry = { generatedAt: '', exercises: { [goExercise.id]: goExercise } };
const SECRET = 'x'.repeat(48);
const raw = (over: Partial<SandboxResult>): SandboxResult => ({ exitCode: 0, stdout: '', stderr: '', timedOut: false, outputLimitExceeded: false, durationMs: 10, ...over });

test('tar archives extract with the system tar', () => {
  const dir = mkdtempSync(join(tmpdir(), 'efl-tar-'));
  const archive = join(dir, 'a.tar');
  writeFileSync(archive, createTar({ 'solution.go': 'package lab\n// ünïcode ✓\n', 'go.mod': 'module x\n' }));
  execFileSync('tar', ['-xf', archive, '-C', dir]);
  assert.equal(readFileSync(join(dir, 'solution.go'), 'utf8'), 'package lab\n// ünïcode ✓\n');
  assert.equal(readFileSync(join(dir, 'go.mod'), 'utf8'), 'module x\n');
});

test('tar refuses path traversal and hidden filenames', () => {
  assert.throws(() => createTar({ '../evil': 'x' }));
  assert.throws(() => createTar({ 'a/b.go': 'x' }));
  assert.throws(() => createTar({ '.bashrc': 'x' }));
});

test('go test -json output is parsed per top-level test with failure messages', () => {
  const lines = [
    { Action: 'run', Test: 'TestA' }, { Action: 'output', Test: 'TestA', Output: '=== RUN   TestA\n' }, { Action: 'pass', Test: 'TestA' },
    { Action: 'run', Test: 'TestB' }, { Action: 'output', Test: 'TestB', Output: '    hidden_test.go:9: want 3, got 4\n' },
    { Action: 'output', Test: 'TestB/case', Output: '    hidden_test.go:12: sub failure\n' }, { Action: 'fail', Test: 'TestB/case' }, { Action: 'fail', Test: 'TestB' },
    { Action: 'fail' },
  ].map(l => JSON.stringify(l)).join('\n');
  const parsed = parseGoTestJson(`noise\n${lines}`);
  assert.deepEqual(parsed.tests.map(t => [t.name, t.passed]), [['TestA', true], ['TestB', false]]);
  assert.match(parsed.tests[1].message!, /want 3, got 4/);
  assert.match(parsed.tests[1].message!, /sub failure/);
});

test('go compiler errors become diagnostics', () => {
  const diags = parseGoBuildErrors('# exercise\n./solution.go:5:2: "os" imported and not used\n./hidden_test.go:3:1: undefined: Foo\n');
  assert.deepEqual(diags.map(d => [d.file, d.line, d.column]), [['solution.go', 5, 2], ['hidden tests', 3, 1]]);
});

test('rust libtest output is parsed with panic messages', () => {
  const out = `running 2 tests\ntest hidden_tests::adds ... ok\ntest hidden_tests::subtracts ... FAILED\n\nfailures:\n\n---- hidden_tests::subtracts stdout ----\nthread 'hidden_tests::subtracts' panicked at solution.rs:20:9:\nassertion \`left == right\` failed\n  left: 1\n right: 2\nnote: run with \`RUST_BACKTRACE=1\` environment variable to display a backtrace\n\n\nfailures:\n    hidden_tests::subtracts\n`;
  const tests = parseRustTestOutput(out);
  assert.deepEqual(tests.map(t => [t.name, t.passed]), [['adds', true], ['subtracts', false]]);
  assert.match(tests[1].message!, /left: 1/);
  assert.doesNotMatch(tests[1].message!, /RUST_BACKTRACE/);
});

test('rust diagnostics map lines inside the hidden test module separately', () => {
  const stderr = 'error[E0308]: mismatched types\n --> solution.rs:3:5\n  |\nerror[E0425]: cannot find function `x`\n --> solution.rs:40:9\nerror: aborting due to 2 previous errors\n';
  const diags = parseRustDiagnostics(stderr, 30);
  assert.deepEqual(diags.map(d => [d.file, d.line]), [['solution.rs', 3], ['hidden tests', 10]]);
  assert.match(diags[0].message, /E0308/);
});

test('tsc diagnostics and node test results are parsed', () => {
  const diags = parseTscDiagnostics('solution.ts(4,10): error TS2322: Type \'string\' is not assignable to type \'number\'.\n');
  assert.deepEqual(diags[0], { file: 'solution.ts', line: 4, column: 10, severity: 'error', message: "TS2322: Type 'string' is not assignable to type 'number'." });
  const tests = parseNodeResults('{"name":"a","nesting":0,"status":"pass"}\n{"name":"inner","nesting":1,"status":"pass"}\n{"name":"b","nesting":0,"status":"fail","message":"boom"}\nnot json\n');
  assert.deepEqual(tests, [{ name: 'a', passed: true }, { name: 'b', passed: false, message: 'boom' }]);
});

test('request validation rejects unknown ids, extra files, extra fields and oversize code', () => {
  const ok = validateRunRequest(registry, { exerciseId: 'go-01-challenge', files: { 'solution.go': 'package lab' } });
  assert.equal(ok.code, 'package lab');
  const reject = (body: unknown, code: string) => assert.throws(() => validateRunRequest(registry, body), (e: unknown) => e instanceof RequestError && e.code === code);
  reject({ exerciseId: 'go-99-challenge', files: { 'solution.go': '' } }, 'unknown_exercise');
  reject({ exerciseId: '../../etc/passwd', files: {} }, 'unknown_exercise');
  reject({ exerciseId: '__proto__', files: {} }, 'unknown_exercise');
  reject({ exerciseId: 'go-01-challenge', files: { 'hidden_test.go': 'x' } }, 'invalid_request');
  reject({ exerciseId: 'go-01-challenge', files: { 'solution.go': 'a', 'go.mod': 'b' } }, 'invalid_request');
  reject({ exerciseId: 'go-01-challenge', files: { 'solution.go': 'x' }, track: 'go' }, 'invalid_request');
  reject({ exerciseId: 'go-01-challenge', files: { 'solution.go': 'x'.repeat(70_000) } }, 'invalid_request');
  reject({ exerciseId: 'go-01-challenge', files: { 'solution.go': 'a\0b' } }, 'invalid_request');
  reject([], 'invalid_request');
});

test('timeouts, memory kills, infra errors and silent crashes are interpreted explicitly', () => {
  assert.equal(interpret(goExercise, '', raw({ timedOut: true, exitCode: 137 })).status, 'timeout');
  assert.match(interpret(goExercise, '', raw({ exitCode: 137 })).summary, /memory/);
  assert.equal(interpret(goExercise, '', raw({ infrastructureError: 'no such image' })).status, 'error');
  const crashed = interpret(goExercise, '', raw({ exitCode: 2, stdout: `${RESULTS_MARKER}\n` }));
  assert.equal(crashed.status, 'failed');
  assert.match(crashed.summary, /No test results/);
  const line = (test: string) => JSON.stringify({ Action: 'pass', Test: test });
  const passing = interpret(goExercise, '', raw({ stdout: `${RESULTS_MARKER}\n${line('TestA')}\n${line('TestB')}\n` }));
  assert.equal(passing.status, 'passed');
});

test('docker failures are infrastructure errors, never learner failures', () => {
  const daemon = 'Cannot connect to the Docker daemon at unix:///var/run/docker.sock. Is the docker daemon running?';
  assert.equal(dockerFailure(1, '', daemon), daemon);
  assert.match(dockerFailure(125, '', 'docker: Error response from daemon: No such image: efl-go-runner:dev.') ?? '', /No such image/);
  assert.equal(dockerFailure(125, '', ''), 'docker run failed');
  // A program that ran always printed a harness marker to stdout, so its own stderr cannot fake a daemon failure.
  assert.equal(dockerFailure(1, `${RESULTS_MARKER}\n`, daemon), undefined);
  assert.equal(dockerFailure(1, '', 'panic: runtime error'), undefined);
  assert.equal(dockerFailure(0, '', daemon), undefined);
});

test('a run where some registered tests never reported is not a pass', () => {
  // e.g. learner code called os.Exit(0) or panicked after TestA completed.
  const partial = interpret(goExercise, '', raw({ stdout: `${RESULTS_MARKER}\n${JSON.stringify({ Action: 'pass', Test: 'TestA' })}\n` }));
  assert.equal(partial.status, 'failed');
  assert.match(partial.summary, /1 of 2 did not run/);
});

test('sandbox arguments enforce isolation and resource limits', () => {
  const args = sandboxArgs('efl-test', 'img', 256).join(' ');
  for (const flag of ['--network=none', '--read-only', '--cap-drop=ALL', '--security-opt=no-new-privileges', '--user=10001:10001', '--memory=256m', '--memory-swap=256m', '--pids-limit=128', '--pull=never', 'nosuid']) {
    assert.ok(args.includes(flag), `missing ${flag}`);
  }
  assert.ok(!args.includes('-v ') && !args.includes('--volume') && !args.includes('--privileged'));
});

test('concurrency gate bounds active and queued jobs', async () => {
  const gate = new ConcurrencyGate(1, 1);
  let release!: () => void;
  const first = gate.run(() => new Promise<string>(r => { release = () => r('first'); }));
  const second = gate.run(async () => 'second');
  assert.equal(await gate.run(async () => 'third'), undefined, 'third job should be rejected while the queue is full');
  release();
  assert.equal(await first, 'first');
  assert.equal(await second, 'second');
  assert.deepEqual(gate.stats.active, 0);
});

test('rate limiter allows the limit then blocks within the window', () => {
  const limiter = new RateLimiter(2, 1000);
  assert.deepEqual([limiter.allow('a', 0), limiter.allow('a', 1), limiter.allow('a', 2), limiter.allow('b', 2), limiter.allow('a', 1001)], [true, true, false, true, true]);
});

test('HTTP server authenticates, validates and runs through the sandbox', async () => {
  const calls: string[] = [];
  const app = buildServer({
    secret: SECRET, registry,
    sandbox: async options => { calls.push(options.image); return raw({ stdout: `${RESULTS_MARKER}\n${JSON.stringify({ Action: 'pass', Test: 'TestA' })}\n${JSON.stringify({ Action: 'pass', Test: 'TestB' })}\n` }); },
  });
  const body = JSON.stringify({ exerciseId: 'go-01-challenge', files: { 'solution.go': 'package lab' } });
  const unsigned = await app.inject({ method: 'POST', url: '/run', payload: body, headers: { 'content-type': 'application/json' } });
  assert.equal(unsigned.statusCode, 401);
  const forged = await app.inject({ method: 'POST', url: '/run', payload: body, headers: { 'content-type': 'application/json', ...signBody('y'.repeat(48), body) } });
  assert.equal(forged.statusCode, 401);
  const tampered = await app.inject({ method: 'POST', url: '/run', payload: body.replace('lab', 'evil'), headers: { 'content-type': 'application/json', ...signBody(SECRET, body) } });
  assert.equal(tampered.statusCode, 401);
  const unknownBody = JSON.stringify({ exerciseId: 'go-02-challenge', files: { 'solution.go': 'x' } });
  const unknown = await app.inject({ method: 'POST', url: '/run', payload: unknownBody, headers: { 'content-type': 'application/json', ...signBody(SECRET, unknownBody) } });
  assert.equal(unknown.statusCode, 404);
  assert.equal(calls.length, 0, 'sandbox must not run for rejected requests');
  const ok = await app.inject({ method: 'POST', url: '/run', payload: body, headers: { 'content-type': 'application/json', ...signBody(SECRET, body) } });
  assert.equal(ok.statusCode, 200);
  assert.equal(ok.json().status, 'passed');
  assert.equal(calls.length, 1);
  const health = await app.inject({ method: 'GET', url: '/health' });
  assert.equal(health.json().exercises, 1);
  await app.close();
});

test('unused @ts-expect-error in hidden tests is explained as an unmet type contract', async () => {
  const { explainTypeContracts, parseTscDiagnostics } = await import('./parsers.ts');
  const source = "import x from './solution';\n// @ts-expect-error 'colour' is not a setting\nconst t = 1;";
  const [diagnostic] = explainTypeContracts(parseTscDiagnostics("hidden.test.ts(2,1): error TS2578: Unused '@ts-expect-error' directive."), source);
  assert.equal(diagnostic.file, 'hidden tests');
  assert.match(diagnostic.message, /^Type contract not met: 'colour' is not a setting\./);
  const [own] = explainTypeContracts(parseTscDiagnostics('solution.ts(3,5): error TS2322: Type mismatch.'), source);
  assert.equal(own.message, 'TS2322: Type mismatch.');
});
