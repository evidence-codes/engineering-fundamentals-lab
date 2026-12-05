// Browser end-to-end check of the learning journey against a running web app + runner.
// Usage: BASE_URL=http://localhost:3000 node tests/e2e/ide.e2e.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { pw = require(require('node:child_process').execSync('npm root -g').toString().trim() + '/playwright'); }
const { chromium, devices } = pw;
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const SHOTS = process.env.SCREENSHOT_DIR;
const solution = readFileSync(new URL('../../curriculum/go/02-packages-main-and-program-execution/debug-2/solution.go', import.meta.url), 'utf8');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', e => errors.push(e.message));

// 1. Lesson page: release state, recall and evidence are shown; trace explanation is locked until a prediction is written.
await page.goto(`${BASE}/lessons/go-02`);
await page.getByRole('heading', { name: 'Recall before reading' }).waitFor();
assert.ok(await page.locator('.badge.release').count() > 0, 'lesson shows its release state');
await page.getByRole('heading', { name: 'Your evidence for this lesson' }).waitFor();
const reveal = page.getByRole('button', { name: /Write a prediction/ }).first();
assert.equal(await reveal.isDisabled(), true);
await page.locator('textarea').first().fill('It fails to compile because strings is unused, then vet complains about %s.');
await page.getByRole('button', { name: 'Reveal explanation' }).first().click();
await page.getByText('Explanation').first().waitFor();
console.log('✓ trace prediction gate works');

// 2. IDE: starter fails with a compile error shown in Problems.
await page.goto(`${BASE}/ide/go-02-debug-2`);
await page.locator('.monaco-editor').waitFor({ timeout: 30_000 });
assert.equal(await page.getByRole('tab', { name: 'Solution' }).count(), 1);
await page.getByRole('button', { name: 'Run tests' }).click();
await page.getByText('Does not compile').waitFor({ timeout: 60_000 });
assert.ok(await page.getByText('"os" imported and not used').count() > 0);
console.log('✓ starter run reports compile diagnostics');
if (SHOTS) await page.screenshot({ path: `${SHOTS}/ide-compile-error.png` });

// 3. Hints are progressive.
await page.getByRole('tab', { name: /Hints/ }).click();
await page.getByRole('button', { name: 'Reveal hint 1 of 4' }).click();
await page.getByRole('button', { name: 'Reveal hint 2 of 4' }).waitFor();
console.log('✓ hints reveal one at a time');

// 4a. The original starter file can be inspected.
await page.getByRole('tab', { name: 'Starter' }).click();
await page.locator('.starter pre').waitFor();
console.log('✓ starter file is inspectable');

// 4. Solution is locked before a genuine attempt (starter code is not an attempt).
await page.getByRole('tab', { name: 'Solution' }).click();
await page.getByText('unlocks after a genuine attempt').waitFor();
console.log('✓ reference solution locked before a genuine attempt');

// 5. Replace the code with a correct solution and pass.
await page.locator('.monaco-editor').click();
await page.keyboard.press('ControlOrMeta+A');
await page.keyboard.press('Delete');
await page.evaluate(code => { const m = window.monaco?.editor.getModels()[0]; m?.setValue(code); }, solution);
await page.getByRole('button', { name: 'Run tests' }).click();
await page.locator('.summary.status-passed').waitFor({ timeout: 60_000 });
assert.equal(await page.locator('.tests li.pass').count(), 3);
console.log('✓ correct solution passes every hidden test in the browser');
if (SHOTS) await page.screenshot({ path: `${SHOTS}/ide-passed.png` });

// 6. Solution now unlocks; progress persists across reloads.
await page.getByRole('tab', { name: 'Solution' }).click();
await page.getByRole('button', { name: 'Show reference solution' }).click();
await page.locator('.solution pre').waitFor();
await page.getByRole('heading', { name: /trade-offs and alternatives/ }).waitFor();
await page.reload();
await page.locator('.exercise-switch a.active', { hasText: '✓' }).waitFor();
console.log('✓ solution unlocks after attempt; progress persists after reload');

// 6b. Home page recommends the next lesson in the TypeScript → Go → Rust → NestJS order.
await page.goto(`${BASE}/`);
await page.getByText('Recommended next').waitFor();
assert.ok(await page.locator('.recommended a').getAttribute('href') === '/lessons/ts-01');
console.log('✓ home page recommends the first incomplete lesson in the recommended order');

// 7. Mobile layout: task/code/results views.
const mobile = await browser.newPage({ ...devices['iPhone 13'] });
await mobile.goto(`${BASE}/ide/ts-01-challenge`);
await mobile.getByRole('button', { name: 'Code' }).click();
await mobile.locator('.monaco-editor').waitFor({ timeout: 30_000 });
await mobile.getByRole('button', { name: 'Results' }).click();
await mobile.getByText('not run').first().waitFor();
if (SHOTS) await mobile.screenshot({ path: `${SHOTS}/ide-mobile.png` });
console.log('✓ mobile layout switches between task, code and results');

assert.deepEqual(errors, [], `page errors: ${errors.join('; ')}`);
await browser.close();
console.log('All browser checks passed.');
