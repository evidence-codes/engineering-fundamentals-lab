import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EMPTY_PROGRESS, completeLessonIfDone, lessonEvidence, independentlySolved, migrate, recordRun, reviewSchedule } from './progress.ts';
import { issueAttemptToken, verifyAttemptToken } from './attempt-token.ts';
import { SlidingWindowLimiter } from './rate-limit.ts';

const fresh = () => structuredClone(EMPTY_PROGRESS);

test('a pass records the attempt number and hint usage at the time of passing', () => {
  const state = fresh();
  recordRun(state, 'go-01-challenge', 'failed', 'tok', '2026-01-01T00:00:00Z');
  state.exercises['go-01-challenge'].hintsRevealed = 1;
  recordRun(state, 'go-01-challenge', 'passed', 'tok', '2026-01-01T00:01:00Z');
  const ex = state.exercises['go-01-challenge'];
  assert.equal(ex.attempts, 2);
  assert.equal(ex.firstPassAttempt, 2);
  assert.equal(ex.hintsBeforePass, 1);
  assert.equal(independentlySolved(ex), false);
});

test('sandbox errors are not counted as attempts', () => {
  const state = fresh();
  recordRun(state, 'x', 'error', undefined, '2026-01-01T00:00:00Z');
  assert.equal(state.exercises.x.attempts, 0);
});

test('a lesson completes only with full evidence: exercises, predictions and explain-back', () => {
  const state = fresh();
  const shape = { id: 'l', exerciseIds: ['a', 'b'], traceCount: 1, explainBackCount: 1 };
  recordRun(state, 'a', 'passed', undefined, '2026-01-01T00:00:00Z');
  recordRun(state, 'b', 'passed', undefined, '2026-01-01T00:00:00Z');
  assert.equal(completeLessonIfDone(state, shape, '2026-01-01T00:00:00Z'), false, 'exercises alone are not enough');
  state.lessons.l.predictions[0] = 'prints 3';
  state.lessons.l.revealed[0] = true;
  state.lessons.l.explainBack[0] = 'too short';
  assert.equal(completeLessonIfDone(state, shape, '2026-01-01T00:00:00Z'), false, 'explain-back must be a real answer');
  state.lessons.l.explainBack[0] = 'A real answer that explains the idea in the learner\'s own words.';
  assert.equal(completeLessonIfDone(state, shape, '2026-01-02T00:00:00Z'), true);
  assert.equal(state.lessons.l.completedAt, '2026-01-02T00:00:00Z');
  assert.equal(lessonEvidence(state, shape).independentlySolved, 2);
});

test('a revealed trace without a prediction does not count as evidence', () => {
  const state = fresh();
  state.lessons.l = { predictions: { 0: '  ' }, revealed: { 0: true }, explainBack: {}, reviewsDone: {} };
  assert.equal(lessonEvidence(state, { id: 'l', exerciseIds: [], traceCount: 1, explainBackCount: 0 }).predictionsCommitted, 0);
});

test('reviews are scheduled relative to lesson completion', () => {
  const state = fresh();
  state.lessons.l = { completedAt: '2026-01-01T00:00:00Z', predictions: {}, revealed: {}, explainBack: {}, reviewsDone: { immediate: '2026-01-01T00:00:00Z' } };
  const items = reviewSchedule(state, [{ id: 'l', review: [{ when: 'immediate', task: 'a' }, { when: '7d', task: 'b' }] }]);
  assert.equal(items.length, 2);
  assert.equal(items[0].done, true);
  assert.equal(items[1].dueAt - items[0].dueAt, 7 * 86_400_000);
});

test('corrupt stored progress is replaced with an empty state', () => {
  assert.deepEqual(migrate({ version: 99 }), EMPTY_PROGRESS);
  assert.deepEqual(migrate('garbage'), EMPTY_PROGRESS);
});

test('attempt tokens are bound to an exercise and a secret', () => {
  const secret = 's'.repeat(40);
  const token = issueAttemptToken(secret, 'go-01-challenge', 1_700_000_000_000);
  assert.equal(verifyAttemptToken(secret, 'go-01-challenge', token, 1_700_000_001_000), true);
  assert.equal(verifyAttemptToken(secret, 'go-01-debug', token, 1_700_000_001_000), false);
  assert.equal(verifyAttemptToken('t'.repeat(40), 'go-01-challenge', token, 1_700_000_001_000), false);
  assert.equal(verifyAttemptToken(secret, 'go-01-challenge', 'nonsense'), false);
});

test('the run limiter blocks after the limit within the window', () => {
  const limiter = new SlidingWindowLimiter(2, 60_000);
  assert.equal(limiter.check('k', 0).allowed, true);
  assert.equal(limiter.check('k', 1).allowed, true);
  assert.equal(limiter.check('k', 2).allowed, false);
  assert.equal(limiter.check('k', 60_001).allowed, true);
});
