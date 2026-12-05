'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PublicExercise, ReferenceSolution, ReleaseState, RunResult, RunErrorBody } from '@efl/shared';
import { progressStore, useProgress } from '@/lib/local-progress-store';
import { completeLessonIfDone, emptyExercise, independentlySolved, lessonEvidence, recordRun, type LessonShape } from '@/lib/progress';
import ReleaseBadge from './ReleaseBadge';
import Markdown from './Markdown';

const CodeEditor = dynamic(() => import('./CodeEditor'), { ssr: false, loading: () => <div className="editor-loading">Loading editor…</div> });

type Tab = 'tests' | 'problems' | 'output' | 'hints' | 'starter' | 'solution';
type MobileView = 'task' | 'code' | 'results';
const KIND_LABEL = { guided: 'Guided', challenge: 'Challenge', debug: 'Debug' } as const;

export interface WorkbenchProps {
  exercise: PublicExercise;
  lesson: { id: string; title: string; number: number; release: ReleaseState; shape: LessonShape; exercises: { id: string; title: string; kind: PublicExercise['kind'] }[] };
  track: { id: string; name: string; color: string };
  nav: { id: string; number: number; title: string; exerciseIds: string[] }[];
}

export default function Workbench({ exercise, lesson, track, nav }: WorkbenchProps) {
  const progress = useProgress();
  const ex = progress.exercises[exercise.id] ?? emptyExercise();
  const [code, setCode] = useState(exercise.starter);
  const [hydrated, setHydrated] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [tab, setTab] = useState<Tab>('tests');
  const [mobileView, setMobileView] = useState<MobileView>('task');
  const [navOpen, setNavOpen] = useState(false);
  const [solution, setSolution] = useState<ReferenceSolution | null>(null);
  const [solutionError, setSolutionError] = useState<string | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Restore the learner's draft after hydration (server render always shows the starter).
  useEffect(() => {
    const draft = progressStore.getSnapshot().exercises[exercise.id]?.draft;
    if (draft !== undefined) setCode(draft);
    setHydrated(true);
    setResult(null); setSolution(null); setRequestError(null); setTab('tests');
  }, [exercise.id]);

  const onChange = useCallback((value: string) => {
    setCode(value);
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => progressStore.update(state => { (state.exercises[exercise.id] ??= emptyExercise()).draft = value; }), 400);
  }, [exercise.id]);

  const run = useCallback(async () => {
    if (running) return;
    setRunning(true); setRequestError(null); setTab('tests'); setMobileView('results');
    try {
      const response = await fetch('/api/run', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ exerciseId: exercise.id, code }) });
      const data = await response.json().catch(() => ({ error: 'The server returned an invalid response.' })) as { result?: RunResult; attemptToken?: string } & Partial<RunErrorBody>;
      if (!response.ok || !data.result) { setRequestError(data.error ?? `Request failed (${response.status}).`); setResult(null); return; }
      const runResult = data.result;
      setResult(runResult);
      if (runResult.status === 'compile_error') setTab('problems');
      const now = new Date().toISOString();
      progressStore.update(state => {
        recordRun(state, exercise.id, runResult.status, data.attemptToken, now);
        state.exercises[exercise.id].draft = code;
        completeLessonIfDone(state, lesson.shape, now);
      });
    } catch {
      setRequestError('Could not reach the server. Check your connection and try again.');
    } finally {
      setRunning(false);
    }
  }, [code, exercise.id, lesson.exercises, lesson.id, running]);

  const reset = () => {
    if (code !== exercise.starter && !window.confirm('Replace your code with the starter code? Your current code will be lost.')) return;
    onChange(exercise.starter);
    setResult(null);
  };

  const revealHint = () => progressStore.update(state => {
    const entry = (state.exercises[exercise.id] ??= emptyExercise());
    entry.hintsRevealed = Math.min(exercise.hints.length, entry.hintsRevealed + 1);
  });

  const showSolution = async () => {
    if (!ex.attemptToken) return;
    if (!ex.passedAt && !window.confirm('Viewing the reference solution now means this exercise will be recorded as "passed with help". Continue?')) return;
    setSolutionError(null);
    const response = await fetch('/api/solution', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ exerciseId: exercise.id, token: ex.attemptToken }) });
    const data = await response.json().catch(() => ({})) as { solution?: ReferenceSolution; error?: string };
    if (!response.ok || !data.solution) { setSolutionError(data.error ?? 'Could not load the solution.'); return; }
    setSolution(data.solution);
    progressStore.update(state => { const entry = (state.exercises[exercise.id] ??= emptyExercise()); entry.solutionViewedAt ??= new Date().toISOString(); });
  };

  const testRows = useMemo(() => {
    if (!result) return exercise.testNames.map(name => ({ name, state: 'pending' as const, message: undefined }));
    const byName = new Map(result.tests.map(t => [t.name, t]));
    const rows = exercise.testNames.map(name => {
      const t = byName.get(name);
      return { name, state: t ? (t.passed ? 'pass' as const : 'fail' as const) : 'skipped' as const, message: t?.message };
    });
    for (const t of result.tests) if (!exercise.testNames.includes(t.name)) rows.push({ name: t.name, state: t.passed ? 'pass' : 'fail', message: t.message });
    return rows;
  }, [result, exercise.testNames]);

  const problems = result?.diagnostics ?? [];
  const lessonIndex = nav.findIndex(n => n.id === lesson.id);
  const exerciseIndex = lesson.exercises.findIndex(e => e.id === exercise.id);
  const nextExercise = lesson.exercises[exerciseIndex + 1];
  const nextLesson = nav[lessonIndex + 1];
  const statusClass = result ? `status-${result.status}` : '';

  return (
    <div className="workbench" style={{ '--accent': track.color } as React.CSSProperties} data-view={mobileView}>
      <aside className={`wb-nav ${navOpen ? 'open' : ''}`} aria-label={`${track.name} lessons`}>
        <div className="wb-nav-head"><Link href={`/tracks/${track.id}`}>{track.name}</Link><button className="icon-btn only-mobile" onClick={() => setNavOpen(false)} aria-label="Close lesson list">×</button></div>
        <ol>
          {nav.map(item => {
            const done = progress.lessons[item.id]?.completedAt;
            return (
              <li key={item.id} className={item.id === lesson.id ? 'current' : ''}>
                <Link href={`/ide/${item.exerciseIds[0]}`} onClick={() => setNavOpen(false)}>
                  <span className="num">{String(item.number).padStart(2, '0')}</span>{item.title}{done && <span className="tick" aria-label="complete">✓</span>}
                </Link>
                {item.id === lesson.id && (
                  <ul>
                    {lesson.exercises.map(e => (
                      <li key={e.id} className={e.id === exercise.id ? 'current' : ''}>
                        <Link href={`/ide/${e.id}`}>{KIND_LABEL[e.kind]}: {e.title}{progress.exercises[e.id]?.passedAt && <span className="tick">✓</span>}</Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ol>
      </aside>

      <section className="wb-task" aria-label="Exercise instructions">
        <div className="wb-task-head">
          <button className="icon-btn" onClick={() => setNavOpen(true)} aria-label="Open lesson list">☰</button>
          <span className="eyebrow">{track.name} · Lesson {String(lesson.number).padStart(2, '0')} · {KIND_LABEL[exercise.kind]}</span>
        </div>
        <h1>{exercise.title}</h1>
        <p className="small"><ReleaseBadge state={lesson.release} /> {exercise.runnerVerified ? <span className="badge ok" title="The reference solution passes and the starter fails in the real sandbox for this exact content.">Exercise runner-verified</span> : <span className="badge warn" title="This exercise's current content has not been verified against the sandbox runner.">Exercise not yet verified</span>}</p>
        <p className="small"><Link href={`/lessons/${lesson.id}`}>Read the lesson: {lesson.title} ↗</Link></p>
        <div className="prose"><Markdown>{exercise.instructions}</Markdown></div>
        <div className="exercise-switch">
          {lesson.exercises.map(e => <Link key={e.id} href={`/ide/${e.id}`} className={e.id === exercise.id ? 'active' : ''}>{KIND_LABEL[e.kind]}{progress.exercises[e.id]?.passedAt ? ' ✓' : ''}</Link>)}
        </div>
        <p className="muted small">Exercise ID <code>{exercise.id}</code> · {exercise.testNames.length} hidden tests · {ex.attempts} attempt{ex.attempts === 1 ? '' : 's'}</p>
      </section>

      <section className="wb-editor" aria-label="Code editor">
        <div className="wb-toolbar">
          <span className="file-tab">{exercise.editableFile}</span>
          <span className="spacer" />
          <button className="btn ghost" onClick={reset} disabled={running}>Reset</button>
          <button className="btn primary" onClick={run} disabled={running || !hydrated} title="Run tests (Ctrl/Cmd + Enter)">{running ? 'Running…' : 'Run tests'}</button>
        </div>
        <div className="wb-code">
          <CodeEditor value={code} language={exercise.language} nest={exercise.track === 'nestjs'} path={`${exercise.id}/${exercise.editableFile}`}
            diagnostics={problems} editableFile={exercise.editableFile} onChange={onChange} onRun={run} />
        </div>
      </section>

      <section className="wb-results" aria-label="Results">
        <div className="tabs" role="tablist">
          {(['tests', 'problems', 'output', 'hints', 'starter', 'solution'] as Tab[]).map(name => (
            <button key={name} role="tab" aria-selected={tab === name} className={tab === name ? 'active' : ''} onClick={() => setTab(name)}>
              {name === 'tests' ? 'Tests' : name === 'problems' ? `Problems${problems.length ? ` (${problems.length})` : ''}` : name === 'output' ? 'Output' : name === 'hints' ? `Hints (${ex.hintsRevealed}/${exercise.hints.length})` : name === 'starter' ? 'Starter' : 'Solution'}
            </button>
          ))}
        </div>
        <div className="tab-body" aria-live="polite">
          {requestError && <div className="alert error">{requestError}</div>}
          {running && <div className="alert">Compiling and running your code in an isolated sandbox…</div>}
          {result && !running && (
            <div className={`summary ${statusClass}`}>
              <strong>{result.status === 'passed' ? 'Passed' : result.status === 'compile_error' ? 'Does not compile' : result.status === 'timeout' ? 'Timed out' : result.status === 'error' ? 'Sandbox error' : 'Tests failing'}</strong> — {result.summary} <span className="muted small">({(result.durationMs / 1000).toFixed(1)}s)</span>
            </div>
          )}
          {result?.status === 'passed' && !running && (
            <div className="success">
              <p>{exercise.successFeedback}</p>
              {independentlySolved(ex) && <p className="small">Solved independently: no hints and no reference solution before passing.</p>}
              <p>{nextExercise ? <Link href={`/ide/${nextExercise.id}`}>Next: {KIND_LABEL[nextExercise.kind]} — {nextExercise.title} →</Link> : lessonEvidence(progress, lesson.shape).complete ? (nextLesson ? <Link href={`/lessons/${nextLesson.id}`}>Lesson complete. Next lesson: {nextLesson.title} →</Link> : <Link href={`/lessons/${lesson.id}`}>Lesson complete. Back to the lesson →</Link>) : <Link href={`/lessons/${lesson.id}#evidence`}>All exercises passed. Finish the trace predictions and explain-back to complete the lesson →</Link>}</p>
            </div>
          )}

          {tab === 'tests' && (
            <ul className="tests">
              {testRows.map(row => (
                <li key={row.name} className={row.state}>
                  <span className="mark" aria-hidden>{row.state === 'pass' ? '✓' : row.state === 'fail' ? '✗' : '○'}</span>
                  <span className="test-name">{row.name}</span>
                  <span className="test-state">{row.state === 'pending' ? 'not run' : row.state === 'skipped' ? 'did not run' : row.state === 'pass' ? 'passed' : 'failed'}</span>
                  {row.message && <pre className="test-message">{row.message}</pre>}
                </li>
              ))}
            </ul>
          )}
          {tab === 'problems' && (
            problems.length === 0 ? <p className="muted">No compiler diagnostics{result ? '' : ' yet'}.</p> : (
              <ul className="problems">
                {problems.map((d, i) => <li key={i} className={d.severity}><code>{d.file}:{d.line}:{d.column}</code> {d.message}</li>)}
              </ul>
            )
          )}
          {tab === 'output' && <pre className="output">{result ? (result.output || '(no output)') + (result.outputTruncated ? '\n[output truncated]' : '') : 'Run the tests to see compiler and test output.'}</pre>}
          {tab === 'hints' && (
            <div className="hints">
              <p className="muted">Hints climb a ladder: concept → approach → mechanism. The last rung is the reference solution, which unlocks after a genuine attempt. Try for a while before opening the next hint; hint use is recorded as evidence of help.</p>
              <ol>{exercise.hints.slice(0, ex.hintsRevealed).map((hint, i) => <li key={i}><Markdown>{hint}</Markdown></li>)}</ol>
              {ex.hintsRevealed < exercise.hints.length ? <button className="btn" onClick={revealHint}>Reveal hint {ex.hintsRevealed + 1} of {exercise.hints.length}</button> : <p className="muted">All hints revealed.</p>}
            </div>
          )}
          {tab === 'starter' && (
            <div className="starter">
              <p className="muted">The original starter for <code>{exercise.editableFile}</code>, read-only. Use Reset to restore it in the editor.</p>
              <pre className="code"><code>{exercise.starter}</code></pre>
            </div>
          )}
          {tab === 'solution' && (
            <div className="solution">
              {solution ? (
                <>
                  <p className="muted">Study it, close it, then reproduce the approach from memory in the editor. Explain each difference from your attempt.</p>
                  <pre className="code"><code>{solution.code}</code></pre>
                  <h4>Why it works, trade-offs and alternatives</h4>
                  <Markdown>{solution.notes}</Markdown>
                </>
              ) : ex.attemptToken ? (
                <>
                  <p>The reference solution is available because you have made a genuine attempt.</p>
                  <button className="btn" onClick={showSolution}>Show reference solution</button>
                  {solutionError && <div className="alert error">{solutionError}</div>}
                </>
              ) : (
                <p className="muted">The reference solution unlocks after a genuine attempt: change the starter code and run the tests at least once.</p>
              )}
            </div>
          )}
        </div>
      </section>

      <nav className="mobile-tabs" aria-label="Workbench views">
        {(['task', 'code', 'results'] as MobileView[]).map(view => (
          <button key={view} className={mobileView === view ? 'active' : ''} onClick={() => setMobileView(view)}>
            {view === 'task' ? 'Task' : view === 'code' ? 'Code' : `Results${result ? (result.status === 'passed' ? ' ✓' : ' ✗') : ''}`}
          </button>
        ))}
        <button className="primary" onClick={run} disabled={running || !hydrated}>{running ? '…' : 'Run'}</button>
      </nav>
    </div>
  );
}
