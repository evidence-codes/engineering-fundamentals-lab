'use client';

import { useMemo, useState } from 'react';
import Editor from '@monaco-editor/react';
import { Activity, BookOpen, Braces, Check, ChevronRight, Code2, Command, FileCode2, FlaskConical, Lightbulb, Play, RotateCcw, Settings2, TerminalSquare } from 'lucide-react';
import { exercises, tracks, type TrackId } from '@/lib/curriculum';

type Tab = 'tests' | 'output' | 'hints';

export default function LearningIDE() {
  const [track, setTrack] = useState<TrackId>('go');
  const [code, setCode] = useState(exercises.go.starter);
  const [tab, setTab] = useState<Tab>('tests');
  const [hintLevel, setHintLevel] = useState(0);
  const [result, setResult] = useState<{ ok?: boolean; summary?: string; output?: string; error?: string; tests?: { name: string; passed: boolean; detail?: string }[] } | null>(null);
  const [running, setRunning] = useState(false);
  const exercise = exercises[track];
  const language = exercise.language;
  const currentTrack = useMemo(() => tracks.find(item => item.id === track)!, [track]);
  const lessonPaths: Record<TrackId, string> = {
    typescript: 'typescript/01-typed-functions.md',
    go: 'go/01-functions-and-errors.md',
    rust: 'rust/01-functions-and-strings.md',
    nestjs: 'nestjs/01-providers-and-dependency-injection.md',
  };
  const lessonUrl = `https://github.com/evidence-codes/engineering-fundamentals-lab/blob/main/docs/lessons/${lessonPaths[track]}`;

  function changeTrack(next: TrackId) {
    setTrack(next); setCode(exercises[next].starter); setResult(null); setHintLevel(0); setTab('tests');
  }

  async function runTests() {
    setRunning(true); setTab('output'); setResult(null);
    try {
      const response = await fetch('/api/run', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ exerciseId: exercise.id, track, code }) });
      const data = await response.json();
      setResult(data);
    } catch (error) {
      setResult({ error: error instanceof Error ? error.message : 'Could not reach the exercise runner.' });
    } finally { setRunning(false); }
  }

  const lineCount = code.split('\n').length;

  return <div className="app-shell">
    <header className="topbar">
      <div className="brand"><div className="brand-mark"><Code2 size={18}/></div><div><strong>Engineering Lab</strong><span>FOUNDATIONS</span></div></div>
      <div className="topbar-center"><span>Learning path</span><ChevronRight size={13}/><b>{currentTrack.name}</b><ChevronRight size={13}/><b>Day {exercise.day}</b></div>
      <div className="topbar-right"><span><i className="status-dot"/> Workspace ready</span><span className="hide-mobile"><Command size={13}/> Personal lab</span></div>
    </header>
    <main className="main">
      <aside className="rail">
        <div className="rail-icon active"><BookOpen size={17}/></div><div className="rail-icon"><Braces size={17}/></div><div className="rail-icon"><FlaskConical size={17}/></div><div className="rail-icon"><Activity size={17}/></div><div style={{marginTop:'auto'}} className="rail-icon"><Settings2 size={17}/></div>
      </aside>
      <aside className="sidebar">
        <div className="sidebar-head"><div className="eyebrow">Your curriculum</div><h2>Engineering foundations</h2><p>Build the mental models behind reliable software.</p></div>
        <div className="track-label">Learning tracks</div>
        {tracks.map(item => <div key={item.id} className={`track ${track===item.id?'selected':''}`} onClick={()=>changeTrack(item.id as TrackId)}><i className="track-dot" style={{background:item.color}}/><div><div className="track-name">{item.name}</div><div className="track-desc">{item.description}</div></div></div>)}
        <div className="track-label">Current lesson</div>
        <div className="lesson-list"><div className="lesson active"><span className="lesson-index">01</span><span>{exercise.title}</span></div><div className="lesson"><span className="lesson-index">02</span><span>Next lesson · Coming soon</span></div></div>
      </aside>
      <section className="content">
        <div className="content-top"><span className="pill">{currentTrack.name}</span><span className="pill">{exercise.level}</span><span>Lesson 01 / Exercise 01</span><a href={lessonUrl} target="_blank" rel="noreferrer" style={{marginLeft:'auto',color:'#8eb8ff',textDecoration:'none'}}>Read full lesson ↗</a></div>
        <h1>{exercise.title}</h1>
        <div className="lead">{exercise.objective}</div>
        <section className="section"><h3><BookOpen size={14} style={{verticalAlign:'middle',marginRight:7}}/>Your task</h3><ul>{exercise.instructions.map((line,index)=><li key={index}>{line}</li>)}</ul></section>
        <section className="section"><h3><Lightbulb size={14} style={{verticalAlign:'middle',marginRight:7}}/>Before you code</h3><div className="callout">Take a moment to reason about the inputs, expected output, and edge cases. Try independently before asking for a hint. Your goal is to understand the solution, not just make the tests pass.</div></section>
        <section className="section"><h3>How to approach it</h3><p>Break the problem into small steps. State the conditions that make an input valid, decide what your function should return, then implement one behaviour at a time. Run the tests when you have a first attempt.</p></section>
      </section>
      <section className="editor-area">
        <div className="editor-header"><div className="file-tab"><FileCode2 size={13} style={{marginRight:8}}/>solution.{language==='typescript'?'ts':language}</div><div className="editor-actions"><button className="small-btn" onClick={()=>{setCode(exercise.starter);setResult(null)}}><RotateCcw size={12} style={{verticalAlign:'middle',marginRight:5}}/>Reset</button><button className="small-btn primary" onClick={runTests} disabled={running}><Play size={12} style={{verticalAlign:'middle',marginRight:5}}/>{running?'Running…':'Run tests'}</button></div></div>
        <div className="editor"><Editor height="100%" theme="vs-dark" language={language} value={code} onChange={value=>setCode(value??'')} options={{fontSize:13,fontFamily:'DM Mono',minimap:{enabled:false},padding:{top:18},scrollBeyondLastLine:false,automaticLayout:true,tabSize:2}}/></div>
        <div className="bottom-panel">
          <div className="tabs"><div className={tab==='tests'?'tab active':''} onClick={()=>setTab('tests')}>Tests</div><div className={tab==='output'?'tab active':''} onClick={()=>setTab('output')}>Output</div><div className={tab==='hints'?'tab active':''} onClick={()=>setTab('hints')}>Hints</div></div>
          <div className="panel-body">
            {tab==='tests' && <>{exercise.tests.map(test=><div className="test-row" key={test.name}><span style={{color:'#66778e'}}>○</span>{test.name}<span style={{marginLeft:'auto',color:'#687990'}}>Not run</span></div>)}<div style={{marginTop:10,color:'#687990'}}>Run your solution to evaluate it against the hidden checks.</div></>}
            {tab==='output' && <>{result?.summary && <div style={{color:result.ok?'#62d5a5':'#ed9ca2',marginBottom:8}}>{result.summary}</div>}{result?.error && <div style={{color:'#ed9ca2'}}>{result.error}</div>}<pre style={{whiteSpace:'pre-wrap',margin:0}}>{result?.output || (running?'Executing in isolated environment…':'No output yet. Run the tests to see compiler and test feedback.')}</pre>{result?.tests?.map(test=><div className="test-row" key={test.name}><span>{test.passed?'✓':'×'}</span>{test.name}</div>)}</>}
            {tab==='hints' && <><div style={{marginBottom:10,color:'#8797ac'}}>Hints are progressive. Reveal one at a time, and try to make progress before opening the next.</div>{exercise.hints.slice(0,hintLevel).map((hint,index)=><div className="hint" key={index}>Hint {index+1}: {hint}</div>)}{hintLevel<exercise.hints.length?<button className="small-btn" onClick={()=>setHintLevel(value=>value+1)}>Reveal hint {hintLevel+1}</button>:<div>All available hints revealed.</div>}</>}
          </div>
        </div>
      </section>
    </main>
    <footer className="footer"><span><TerminalSquare size={11} style={{verticalAlign:'middle',marginRight:5}}/>Browser IDE</span><span>{language.toUpperCase()}</span><span>{lineCount} lines</span><span>Prototype · Local runner</span></footer>
  </div>;
}
