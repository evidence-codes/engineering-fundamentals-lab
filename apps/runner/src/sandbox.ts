import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { BoundedCapture } from './capture.ts';
import { createTar } from './tar.ts';

export interface SandboxOptions {
  image: string;
  files: Record<string, string>;
  script: string;
  timeoutMs: number;
  memoryMb: number;
}

export interface SandboxResult {
  exitCode: number;
  stdout: string;
  stderr: string;
  timedOut: boolean;
  outputLimitExceeded: boolean;
  /** The sandbox itself could not run (docker missing, image missing, daemon down). */
  infrastructureError?: string;
  durationMs: number;
}

const DOCKER = process.env.DOCKER_BIN || 'docker';
/** Hard ceiling on bytes read from a sandbox before it is killed (protects runner memory). */
const KILL_AFTER_BYTES = 4 * 1024 * 1024;

export function sandboxArgs(name: string, image: string, memoryMb: number): string[] {
  return [
    'run', '--rm', '-i', '--name', name, '--label', 'efl.sandbox=1',
    '--pull=never',
    '--network=none',
    '--read-only',
    '--cap-drop=ALL',
    '--security-opt=no-new-privileges',
    '--user=10001:10001',
    `--memory=${memoryMb}m`, `--memory-swap=${memoryMb}m`,
    `--cpus=${process.env.RUNNER_CPUS || '1'}`,
    '--pids-limit=128',
    '--ulimit', 'nofile=256:256',
    '--ulimit', 'fsize=268435456:268435456',
    '--ulimit', 'core=0:0',
    '--tmpfs', '/tmp:rw,exec,nosuid,nodev,size=384m,mode=1777',
    '--env', 'HOME=/tmp',
    '--workdir', '/tmp',
    '--stop-timeout', '1',
    image,
  ];
}

function docker(args: string[], timeoutMs = 10_000): Promise<number> {
  return new Promise(resolve => {
    const child = spawn(DOCKER, args, { stdio: 'ignore' });
    const timer = setTimeout(() => child.kill('SIGKILL'), timeoutMs);
    child.on('close', code => { clearTimeout(timer); resolve(code ?? 1); });
    child.on('error', () => { clearTimeout(timer); resolve(1); });
  });
}

/** Kill and remove a sandbox container. Killing the docker CLI alone would leave the container running. */
export async function destroyContainer(name: string): Promise<void> {
  await docker(['kill', name]);
  await docker(['rm', '-f', name]);
}

const DAEMON_UNREACHABLE = /^(Cannot connect to the Docker daemon|error during connect|failed to connect to the docker API)/im;

/**
 * Decide whether a finished `docker run` failed because of docker itself rather than the learner's program.
 * Exit 125 is docker's own failure code (unknown image, daemon error). When the daemon is unreachable the
 * CLI exits 1 instead; that case is recognised only with empty stdout, because every sandbox script
 * prints a marker to stdout, so a program that ran cannot produce it.
 */
export function dockerFailure(code: number | null, stdout: string, stderr: string): string | undefined {
  const tail = stderr.trim().split('\n').slice(-3).join('\n');
  if (code === 125) return tail || 'docker run failed';
  if (code !== 0 && stdout.trim() === '' && DAEMON_UNREACHABLE.test(stderr)) return tail;
  return undefined;
}

export function runInSandbox(options: SandboxOptions): Promise<SandboxResult> {
  const name = `efl-${randomUUID()}`;
  const started = Date.now();
  const archive = createTar(options.files);
  const script = `set -u\nmkdir -p /tmp/w && cd /tmp/w && tar -x -f - || { echo "workspace extraction failed" >&2; exit 90; }\n${options.script}\n`;
  const args = [...sandboxArgs(name, options.image, options.memoryMb), 'sh', '-c', script];

  return new Promise(resolve => {
    const stdout = new BoundedCapture(96 * 1024, 160 * 1024);
    const stderr = new BoundedCapture(48 * 1024, 48 * 1024);
    let timedOut = false;
    let outputLimitExceeded = false;
    let settled = false;
    let killing: Promise<void> | undefined;
    const child = spawn(DOCKER, args, { stdio: ['pipe', 'pipe', 'pipe'] });

    const kill = () => { killing ??= destroyContainer(name); return killing; };
    const timer = setTimeout(() => { timedOut = true; void kill(); }, options.timeoutMs);
    const onData = (capture: BoundedCapture) => (chunk: Buffer) => {
      capture.push(chunk.toString('utf8'));
      if (stdout.total + stderr.total > KILL_AFTER_BYTES && !outputLimitExceeded) { outputLimitExceeded = true; void kill(); }
    };
    child.stdout.on('data', onData(stdout));
    child.stderr.on('data', onData(stderr));
    child.stdin.on('error', () => { /* container exited before reading all input */ });
    child.stdin.end(archive);

    const finish = async (exitCode: number, infrastructureError?: string) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (killing) await killing;
      // Defensive cleanup: `--rm` removes the container, but make sure nothing is left behind.
      if (timedOut || outputLimitExceeded || infrastructureError) await docker(['rm', '-f', name]);
      resolve({
        exitCode, stdout: stdout.toString(), stderr: stderr.toString(), timedOut, outputLimitExceeded,
        infrastructureError, durationMs: Date.now() - started,
      });
    };
    child.on('error', error => void finish(1, `Could not start the sandbox: ${error.message}`));
    child.on('close', code => {
      const failure = timedOut ? undefined : dockerFailure(code, stdout.toString(), stderr.toString());
      if (failure) void finish(code ?? 1, failure);
      else void finish(code ?? 1);
    });
  });
}
