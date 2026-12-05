'use client';
import { useState } from 'react';
import { progressStore, useProgress } from '@/lib/local-progress-store';
import { completeLessonIfDone, emptyLesson, type LessonShape } from '@/lib/progress';
import Markdown from './Markdown';

export default function TraceBlock({ lessonId, index, trace, shape }: { lessonId: string; index: number; trace: { prompt: string; code: string; answer: string }; shape: LessonShape }) {
  const progress = useProgress();
  const saved = progress.lessons[lessonId];
  const [draft, setDraft] = useState<string | undefined>(undefined);
  const prediction = draft ?? saved?.predictions[index] ?? '';
  const revealed = Boolean(saved?.revealed[index]);
  const persist = (mutate: (l: ReturnType<typeof emptyLesson>) => void) => progressStore.update(state => { mutate(state.lessons[lessonId] ??= emptyLesson()); completeLessonIfDone(state, shape, new Date().toISOString()); });

  return (
    <div className="trace">
      <p className="trace-prompt"><b>Trace {index + 1}.</b> <Markdown inline>{trace.prompt}</Markdown></p>
      <pre className="code"><code>{trace.code}</code></pre>
      <label className="field-label" htmlFor={`trace-${lessonId}-${index}`}>Your prediction</label>
      <textarea
        id={`trace-${lessonId}-${index}`}
        value={prediction}
        rows={3}
        placeholder="What happens, and why? Commit to an answer before revealing."
        onChange={event => setDraft(event.target.value)}
        onBlur={() => persist(l => { l.predictions[index] = prediction; })}
      />
      {revealed ? (
        <div className="answer"><b>Explanation</b><Markdown>{trace.answer}</Markdown></div>
      ) : (
        <button className="btn" disabled={prediction.trim().length < 10} onClick={() => persist(l => { l.predictions[index] = prediction; l.revealed[index] = true; })}>
          {prediction.trim().length < 10 ? 'Write a prediction to unlock the explanation' : 'Reveal explanation'}
        </button>
      )}
    </div>
  );
}
