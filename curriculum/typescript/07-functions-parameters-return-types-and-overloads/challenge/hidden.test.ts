import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fail, parsePort, readSetting, retry, type Env } from './solution';

const env: Env = { HOST: 'example.test', PORT: '8080', RATIO: '0.5', BAD: 'abc', BLANK: '' };

// Compile-time contracts.
const host: string = readSetting(env, 'HOST', 'localhost');
const port: number = readSetting(env, 'PORT', 80);
const maybe: string | undefined = readSetting(env, 'HOST');
// @ts-expect-error without a fallback, readSetting may return undefined
const notDefinite: string = readSetting(env, 'HOST');
// @ts-expect-error a number fallback gives a number, not a string
const wrongKind: string = readSetting(env, 'PORT', 80);
// @ts-expect-error a fallback must be a string or a number
const badFallback = () => readSetting(env, 'DEBUG', true);
// @ts-expect-error onFailure receives (error, attempt), so a string parameter cannot accept the attempt number
const badCallback = () => retry(() => 1, 2, (_error: unknown, attempt: string) => attempt);
const failNever: (message: string) => never = fail;
void host; void port; void maybe; void notDefinite; void wrongKind; void badFallback; void badCallback; void failNever;

test('retry returns the first successful result and reports each failure', () => {
  let calls = 0;
  const failures: Array<[string, number]> = [];
  const result = retry(() => {
    calls += 1;
    if (calls < 3) throw new Error(`boom ${calls}`);
    return 42;
  }, 5, (error, attempt) => failures.push([(error as Error).message, attempt]));
  assert.equal(result, 42);
  assert.equal(calls, 3);
  assert.deepEqual(failures, [['boom 1', 1], ['boom 2', 2]]);
});

test('retry re-throws the last error itself when every attempt fails', () => {
  const errors = [new Error('first'), new SyntaxError('second')];
  let call = 0;
  assert.throws(() => retry(() => { throw errors[call++]; }, 2), (error: unknown) => error === errors[1]);
  assert.equal(call, 2);
  assert.equal(retry(() => 7, 1), 7, 'onFailure is optional');
});

test('retry validates attempts before calling the task', () => {
  for (const attempts of [0, -1, 1.5, Number.NaN]) {
    let called = false;
    assert.throws(() => retry(() => { called = true; return 1; }, attempts), RangeError, `attempts ${attempts}`);
    assert.equal(called, false, `task must not run when attempts is ${attempts}`);
  }
});

test('readSetting returns strings, fallbacks and parsed numbers', () => {
  assert.equal(readSetting(env, 'HOST'), 'example.test');
  assert.equal(readSetting(env, 'MISSING'), undefined);
  assert.equal(readSetting(env, 'MISSING', 'localhost'), 'localhost');
  assert.equal(readSetting(env, 'BLANK', 'x'), '', 'an empty string is a value, not a missing setting');
  assert.equal(readSetting(env, 'PORT', 80), 8080);
  assert.equal(readSetting(env, 'RATIO', 1), 0.5);
  assert.equal(readSetting(env, 'MISSING', 3), 3);
  for (const key of ['BAD', 'BLANK']) {
    assert.throws(() => readSetting(env, key, 1), (error: unknown) => error instanceof TypeError && error.message.includes(key));
  }
});

test('fail throws and parsePort accepts only ports written with digits', () => {
  assert.throws(() => fail('stop here'), { message: 'stop here' });
  assert.equal(parsePort('8080'), 8080);
  assert.equal(parsePort('1'), 1);
  assert.equal(parsePort('65535'), 65535);
  for (const text of ['0', '65536', '-1', '80.5', ' 80', '', 'http', '1e3']) {
    assert.throws(() => parsePort(text), (error: unknown) => error instanceof Error && error.message.includes(text), `parsePort(${JSON.stringify(text)})`);
  }
});
