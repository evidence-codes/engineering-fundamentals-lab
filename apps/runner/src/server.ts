import Fastify from 'fastify';
import { spawn } from 'node:child_process';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';

const app = Fastify({ logger: true, bodyLimit: 45_000 });
const PORT = Number(process.env.RUNNER_PORT || 4318);
const images: Record<string, string> = {
  go: process.env.GO_RUNNER_IMAGE || 'efl-go-runner:dev',
  rust: process.env.RUST_RUNNER_IMAGE || 'efl-rust-runner:dev',
  typescript: process.env.TS_RUNNER_IMAGE || 'efl-node-runner:dev',
  nestjs: process.env.TS_RUNNER_IMAGE || 'efl-node-runner:dev',
};
const exerciseIds: Record<string, string> = { go: 'go-day-01-ex-01', rust: 'rust-day-01-ex-01', typescript: 'ts-day-01-ex-01', nestjs: 'nestjs-day-01-ex-01' };

type TestResult = { name: string; passed: boolean; detail?: string };
function execute(args: string[], timeoutMs: number): Promise<{ code: number; output: string }> {
  return new Promise(resolve => {
    const child = spawn('docker', args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let output = '';
    const append = (chunk: Buffer) => { output += chunk.toString(); if (output.length > 20_000) output = output.slice(-20_000); };
    child.stdout.on('data', append); child.stderr.on('data', append);
    const timer = setTimeout(() => child.kill('SIGKILL'), timeoutMs);
    child.on('close', code => { clearTimeout(timer); resolve({ code: code ?? 1, output }); });
    child.on('error', error => { clearTimeout(timer); resolve({ code: 1, output: error.message }); });
  });
}

function harness(track: string, code: string): { files: Record<string, string>; command: string[] } {
  if (track === 'go') return {
    files: { 'main.go': code, 'main_test.go': `package main
import "testing"
func TestCalculateTotalValid(t *testing.T) { got, err := calculateTotal(12.5, 4); if err != nil || got != 50 { t.Fatalf("want 50, nil; got %v, %v", got, err) } }
func TestCalculateTotalRejectsNegativePrice(t *testing.T) { if _, err := calculateTotal(-1, 2); err == nil { t.Fatal("expected error for negative price") } }
func TestCalculateTotalRejectsZeroQuantity(t *testing.T) { if _, err := calculateTotal(10, 0); err == nil { t.Fatal("expected error for zero quantity") } }
func TestCalculateTotalRejectsNegativeQuantity(t *testing.T) { if _, err := calculateTotal(10, -2); err == nil { t.Fatal("expected error for negative quantity") } }
` },
    command: ['sh', '-lc', 'GOCACHE=/tmp/go-cache GO111MODULE=off go test -v'],
  };
  if (track === 'rust') return {
    files: { 'main.rs': `${code}
#[cfg(test)]
mod hidden_tests {
 use super::*;
 #[test] fn formats_profile() { assert_eq!(profile_summary("Ada", 28), "Ada is 28 years old."); }
 #[test] fn supports_other_names() { assert_eq!(profile_summary("Lin", 35), "Lin is 35 years old."); }
}
` },
    command: ['sh', '-lc', 'rustc --test main.rs -o /tmp/efl-tests && /tmp/efl-tests'],
  };
  if (track === 'typescript') return {
    files: { 'solution.ts': code, 'hidden.test.ts': `import { test } from 'node:test'; import assert from 'node:assert/strict'; import { formatProfile } from './solution.ts';
test('formats the profile', () => assert.equal(formatProfile('Ada', 28), 'Ada is 28 years old.'));
test('uses supplied values', () => assert.equal(formatProfile('Lin', 35), 'Lin is 35 years old.'));
` },
    command: ['tsx', '--test', 'hidden.test.ts'],
  };
  return {
    files: { 'solution.ts': code, 'hidden.test.ts': `import { test } from 'node:test'; import assert from 'node:assert/strict'; import { HealthService } from './solution.ts';
test('health service exposes getStatus', () => { const service = new HealthService(); assert.equal(typeof service.getStatus, 'function'); });
test('health service returns ready', () => { const service = new HealthService(); assert.equal(service.getStatus(), 'ready'); });
` },
    command: ['tsx', '--test', 'hidden.test.ts'],
  };
}

app.get('/health', async () => ({ status: 'ok', service: 'exercise-runner' }));
app.post('/run', async (request, reply) => {
  const body = request.body as { exerciseId?: string; track?: string; code?: string };
  const { exerciseId, track, code } = body || {};
  if (!track || !images[track] || exerciseIds[track] !== exerciseId || typeof code !== 'string' || code.length > 40_000) return reply.code(400).send({ error: 'Invalid exercise request.' });
  const workdir = await mkdtemp(join(tmpdir(), `efl-${randomUUID()}-`));
  try {
    const plan = harness(track, code);
    for (const [filename, contents] of Object.entries(plan.files)) await writeFile(join(workdir, filename), contents, { mode: 0o600 });
    const args = ['run', '--rm', '--network=none', '--read-only', '--cap-drop=ALL', '--security-opt=no-new-privileges', '--memory=256m', '--cpus=1', '--pids-limit=64', '--user=10001:10001', '--tmpfs', '/tmp:rw,nosuid,size=64m', '-v', `${workdir}:/workspace:ro`, '-w', '/workspace', images[track], ...plan.command];
    const result = await execute(args, 8_000);
    const passed = result.code === 0;
    const tests: TestResult[] = [{ name: 'Hidden test suite', passed, detail: passed ? 'All checks passed.' : 'One or more checks failed. Inspect the compiler or test output.' }];
    return reply.send({ ok: passed, summary: passed ? 'All tests passed' : 'Tests failed', output: result.output, tests });
  } finally { await rm(workdir, { recursive: true, force: true }); }
});

app.listen({ host: '0.0.0.0', port: PORT }).catch(error => { app.log.error(error); process.exit(1); });
