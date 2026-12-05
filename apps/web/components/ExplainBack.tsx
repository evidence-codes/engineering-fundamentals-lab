'use client';
import { useState } from 'react';
import { progressStore, useProgress } from '@/lib/local-progress-store';
import { emptyLesson } from '@/lib/progress';
import Markdown from './Markdown';

export default function ExplainBack({ lessonId, questions }: { lessonId: string; questions: string[] }) {
  const progress = useProgress();
  const saved = progress.lessons[lessonId]?.explainBack ?? {};
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const answered = questions.filter((_, i) => (drafts[i] ?? saved[i] ?? '').trim().length >= 40).length;
  return (
    <section>
      <h2>Explain-back</h2>
      <p className="muted">Answer in your own words, as if teaching another engineer. Your answers are saved on this device. ({answered}/{questions.length} answered)</p>
      {questions.map((question, index) => (
        <div key={index} className="explain">
          <label htmlFor={`eb-${lessonId}-${index}`}><Markdown inline>{question}</Markdown></label>
          <textarea
            id={`eb-${lessonId}-${index}`}
            rows={4}
            value={drafts[index] ?? saved[index] ?? ''}
            onChange={event => setDrafts(d => ({ ...d, [index]: event.target.value }))}
            onBlur={() => { const value = drafts[index]; if (value !== undefined) progressStore.update(state => { (state.lessons[lessonId] ??= emptyLesson()).explainBack[index] = value; }); }}
          />
        </div>
      ))}
    </section>
  );
}
