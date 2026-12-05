import type { Diagnostic, RegistryExercise, TestOutcome } from '@efl/shared';
import { parseGoBuildErrors, parseGoTestJson, parseNodeResults, parseRustDiagnostics, parseRustTestOutput, parseTscDiagnostics, explainTypeContracts } from './parsers.ts';

export const RESULTS_MARKER = '__EFL_RESULTS_7f3c__';
export const COMPILE_FAILED_MARKER = '__EFL_COMPILE_FAILED_7f3c__';

export interface Plan {
  image: string;
  files: Record<string, string>;
  script: string;
}

export interface ParsedRun {
  compileFailed: boolean;
  diagnostics: Diagnostic[];
  tests: TestOutcome[];
  /** Human-readable output for the learner. */
  display: string;
}

export function imageFor(language: RegistryExercise['language']): string {
  if (language === 'go') return process.env.GO_RUNNER_IMAGE || 'efl-go-runner:dev';
  if (language === 'rust') return process.env.RUST_RUNNER_IMAGE || 'efl-rust-runner:dev';
  return process.env.NODE_RUNNER_IMAGE || 'efl-node-runner:dev';
}

const RUST_TEST_PRELUDE = '\n\n#[cfg(test)]\n#[allow(unused_imports)]\nmod hidden_tests {\n    use super::*;\n';

export function rustTestModuleStartLine(learnerCode: string): number {
  return learnerCode.split('\n').length + RUST_TEST_PRELUDE.split('\n').length - 1;
}

function tsconfig(nest: boolean) {
  return JSON.stringify({
    compilerOptions: {
      target: 'ES2022', module: 'commonjs', moduleResolution: 'node', strict: true, outDir: '/tmp/build', rootDir: '.',
      noEmitOnError: true, esModuleInterop: true, skipLibCheck: true, pretty: false, types: ['node'],
      lib: ['ES2023'], forceConsistentCasingInFileNames: true,
      ...(nest ? { experimentalDecorators: true, emitDecoratorMetadata: true, strictPropertyInitialization: false } : {}),
    },
    files: ['solution.ts', 'hidden.test.ts'],
  }, null, 2);
}

export function planRun(exercise: RegistryExercise, learnerCode: string): Plan {
  const image = imageFor(exercise.language);
  if (exercise.language === 'go') {
    return {
      image,
      files: { 'go.mod': 'module exercise\n\ngo 1.24\n', 'solution.go': learnerCode, ...exercise.testFiles },
      script: [
        'cp -a /opt/gocache /tmp/gocache 2>/dev/null || true',
        'export GOCACHE=/tmp/gocache',
        'go test -json -count=1 -timeout 15s . > /tmp/test.json 2> /tmp/build.txt',
        'status=$?',
        'cat /tmp/build.txt >&2',
        `echo ${RESULTS_MARKER}`,
        'cat /tmp/test.json',
        'exit $status',
      ].join('\n'),
    };
  }
  if (exercise.language === 'rust') {
    const tests = Object.values(exercise.testFiles).join('\n');
    const source = `${learnerCode}${RUST_TEST_PRELUDE}${tests}\n}\n`;
    const externs = exercise.crates.map(crate => `$(cat /opt/rustdeps/extern-${crate})`).join(' ');
    const deps = exercise.crates.length ? '-L dependency=/opt/rustdeps/target/debug/deps' : '';
    return {
      image,
      files: { 'solution.rs': source },
      script: [
        `rustc --edition 2021 --test -C debuginfo=0 -A dead_code ${deps} ${externs} solution.rs -o /tmp/tests 2> /tmp/compile.txt`,
        'status=$?',
        'cat /tmp/compile.txt >&2',
        `if [ $status -ne 0 ]; then echo ${COMPILE_FAILED_MARKER}; exit 3; fi`,
        `echo ${RESULTS_MARKER}`,
        '/tmp/tests --color never 2>&1',
      ].join('\n'),
    };
  }
  const nest = exercise.track === 'nestjs';
  return {
    image,
    files: { 'tsconfig.json': tsconfig(nest), 'solution.ts': learnerCode, ...exercise.testFiles },
    script: [
      'tsc -p tsconfig.json > /tmp/tsc.txt 2>&1',
      'status=$?',
      'cat /tmp/tsc.txt',
      `if [ $status -ne 0 ]; then echo ${COMPILE_FAILED_MARKER}; exit 3; fi`,
      'node --test --test-timeout=10000 --test-reporter=spec --test-reporter-destination=stdout --test-reporter=/opt/efl/reporter.mjs --test-reporter-destination=/tmp/results.jsonl /tmp/build/hidden.test.js 2>&1',
      'status=$?',
      `echo ${RESULTS_MARKER}`,
      'cat /tmp/results.jsonl 2>/dev/null',
      'exit $status',
    ].join('\n'),
  };
}

function afterLastMarker(text: string, marker: string): { before: string; after: string } {
  const index = text.lastIndexOf(marker);
  if (index === -1) return { before: text, after: '' };
  return { before: text.slice(0, index), after: text.slice(index + marker.length) };
}

export function parseRun(exercise: RegistryExercise, learnerCode: string, stdout: string, stderr: string): ParsedRun {
  if (exercise.language === 'go') {
    const { after } = afterLastMarker(stdout, RESULTS_MARKER);
    const parsed = parseGoTestJson(after);
    const diagnostics = parseGoBuildErrors(stderr + '\n' + parsed.buildOutput);
    const compileFailed = parsed.buildFailed || (diagnostics.length > 0 && parsed.tests.length === 0);
    return { compileFailed, diagnostics, tests: parsed.tests, display: [stderr.trim(), parsed.buildOutput.trim(), parsed.display.trim()].filter(Boolean).join('\n') };
  }
  if (exercise.language === 'rust') {
    const startLine = rustTestModuleStartLine(learnerCode);
    const diagnostics = parseRustDiagnostics(stderr, startLine);
    const compileFailed = stdout.includes(COMPILE_FAILED_MARKER);
    const { after } = afterLastMarker(stdout, RESULTS_MARKER);
    return { compileFailed, diagnostics, tests: compileFailed ? [] : parseRustTestOutput(after), display: [stderr.trim(), after.trim()].filter(Boolean).join('\n') };
  }
  const compileFailed = stdout.includes(COMPILE_FAILED_MARKER);
  const { before, after } = afterLastMarker(stdout, RESULTS_MARKER);
  const diagnostics = explainTypeContracts(parseTscDiagnostics(before), exercise.testFiles['hidden.test.ts'] ?? '');
  const contractNotes = diagnostics.filter(d => d.message.startsWith('Type contract not met')).map(d => d.message);
  const display = [before.replace(COMPILE_FAILED_MARKER, '').trim(), ...contractNotes].filter(Boolean).join('\n');
  return { compileFailed, diagnostics, tests: compileFailed ? [] : parseNodeResults(after), display: [display, stderr.trim()].filter(Boolean).join('\n') };
}
