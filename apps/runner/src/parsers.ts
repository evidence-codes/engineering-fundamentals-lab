import type { Diagnostic, TestOutcome } from '@efl/shared';

const LEARNER_FILES = new Set(['solution.go', 'solution.ts', 'solution.rs']);

function fileLabel(file: string): string {
  const base = file.replace(/^\.\//, '').split('/').pop() ?? file;
  return LEARNER_FILES.has(base) ? base : 'hidden tests';
}

// ---------------------------------------------------------------- Go
interface GoEvent { Action?: string; Test?: string; Output?: string; ImportPath?: string; Package?: string }

export function parseGoTestJson(text: string): { tests: TestOutcome[]; display: string; buildFailed: boolean; buildOutput: string } {
  const outputs = new Map<string, string[]>();
  const results = new Map<string, boolean>();
  const order: string[] = [];
  let display = '';
  let buildOutput = '';
  let buildFailed = false;
  for (const line of text.split('\n')) {
    if (!line.startsWith('{')) continue;
    let event: GoEvent;
    try { event = JSON.parse(line) as GoEvent; } catch { continue; }
    if (event.Action === 'build-output') { buildOutput += event.Output ?? ''; continue; }
    if (event.Action === 'build-fail') { buildFailed = true; continue; }
    if (event.Action === 'output') {
      display += event.Output ?? '';
      if (event.Output?.includes('[build failed]') || event.Output?.includes('[setup failed]')) buildFailed = true;
      if (event.Test) {
        if (!outputs.has(event.Test)) outputs.set(event.Test, []);
        outputs.get(event.Test)!.push(event.Output ?? '');
      }
      continue;
    }
    if (event.Test && (event.Action === 'pass' || event.Action === 'fail')) {
      if (!results.has(event.Test)) order.push(event.Test);
      results.set(event.Test, event.Action === 'pass');
    }
  }
  const tests = order.filter(name => !name.includes('/')).map(name => {
    const passed = results.get(name)!;
    if (passed) return { name, passed };
    const messages = [name, ...order.filter(sub => sub.startsWith(`${name}/`))]
      .flatMap(test => outputs.get(test) ?? [])
      .filter(line => !/^\s*(=== RUN|=== PAUSE|=== CONT|--- (PASS|FAIL|SKIP))/.test(line))
      .map(line => line.replace(/^\s+/, ''))
      .join('')
      .trim();
    return { name, passed, message: messages || 'Test failed.' };
  });
  return { tests, display, buildFailed, buildOutput };
}

export function parseGoBuildErrors(text: string): Diagnostic[] {
  const diagnostics: Diagnostic[] = [];
  for (const match of text.matchAll(/^(?:\.\/|\/tmp\/w\/)?([\w.-]+\.go):(\d+):(\d+): (.+)$/gm)) {
    diagnostics.push({ file: fileLabel(match[1]), line: Number(match[2]), column: Number(match[3]), severity: 'error', message: match[4] });
  }
  return diagnostics;
}

// ---------------------------------------------------------------- Rust
export function parseRustDiagnostics(text: string, testModuleStartLine: number): Diagnostic[] {
  const diagnostics: Diagnostic[] = [];
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    const head = /^(error|warning)(\[E\d+\])?: (.+)$/.exec(lines[i]);
    if (!head) continue;
    if (/^(aborting due to|could not compile)/.test(head[3]) || /^\d+ warnings? emitted/.test(head[3])) continue;
    const location = lines.slice(i + 1, i + 4).map(l => /^\s*--> ([^:]+):(\d+):(\d+)/.exec(l)).find(Boolean);
    if (!location) continue;
    const line = Number(location[2]);
    const inTests = line > testModuleStartLine;
    diagnostics.push({
      file: inTests ? 'hidden tests' : 'solution.rs', line: inTests ? line - testModuleStartLine : line, column: Number(location[3]),
      severity: head[1] === 'error' ? 'error' : 'warning', message: `${head[2] ? `${head[2]} ` : ''}${head[3]}`,
    });
  }
  return diagnostics;
}

export function parseRustTestOutput(text: string): TestOutcome[] {
  const failures = new Map<string, string>();
  const blocks = text.split(/^---- (\S+) stdout ----$/m);
  for (let i = 1; i < blocks.length; i += 2) {
    const body = blocks[i + 1].split(/^\s*(?:failures:|----)\s*$/m)[0];
    failures.set(blocks[i], body.replace(/^note: run with `RUST_BACKTRACE=1`.*$/m, '').trim());
  }
  const tests: TestOutcome[] = [];
  for (const match of text.matchAll(/^test (\S+) \.\.\. (ok|FAILED|ignored)$/gm)) {
    if (match[2] === 'ignored') continue;
    const name = match[1].replace(/^hidden_tests::/, '');
    const passed = match[2] === 'ok';
    tests.push(passed ? { name, passed } : { name, passed, message: failures.get(match[1]) || 'Test failed.' });
  }
  return tests;
}

// ---------------------------------------------------------------- TypeScript / Node
export function parseTscDiagnostics(text: string): Diagnostic[] {
  const diagnostics: Diagnostic[] = [];
  for (const match of text.matchAll(/^([\w./-]+\.ts)\((\d+),(\d+)\): (error|warning) (TS\d+): (.+)$/gm)) {
    diagnostics.push({ file: fileLabel(match[1]), line: Number(match[2]), column: Number(match[3]), severity: match[4] as 'error', message: `${match[5]}: ${match[6]}` });
  }
  return diagnostics;
}

/**
 * Hidden TypeScript tests state compile-time contracts as `// @ts-expect-error <description>` lines.
 * When the learner's types are too permissive, tsc reports TS2578 ("Unused '@ts-expect-error'
 * directive") inside a file the learner cannot see. Rewrite those into the contract they describe.
 */
export function explainTypeContracts(diagnostics: Diagnostic[], testSource: string): Diagnostic[] {
  const lines = testSource.split('\n');
  return diagnostics.map(d => {
    if (d.file !== 'hidden tests' || !d.message.startsWith('TS2578')) return d;
    const description = lines[d.line - 1]?.match(/@ts-expect-error\s*(.*)$/)?.[1]?.trim();
    return {
      ...d,
      message: `Type contract not met${description ? `: ${description}` : ''}. Your types accept code that should be a compile error — make them as precise as the exercise describes.`,
    };
  });
}

interface NodeResult { name: string; status: 'pass' | 'fail'; nesting: number; message?: string }

export function parseNodeResults(text: string): TestOutcome[] {
  const tests: TestOutcome[] = [];
  for (const line of text.split('\n')) {
    if (!line.startsWith('{')) continue;
    let result: NodeResult;
    try { result = JSON.parse(line) as NodeResult; } catch { continue; }
    if (typeof result.name !== 'string' || result.nesting !== 0) continue;
    tests.push(result.status === 'pass' ? { name: result.name, passed: true } : { name: result.name, passed: false, message: result.message || 'Test failed.' });
  }
  return tests;
}
