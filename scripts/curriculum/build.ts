/**
 * Curriculum compiler and validator.
 *
 * Reads curriculum/<track>/track.yaml and curriculum/<track>/<NN-slug>/ lesson folders,
 * validates every lesson and exercise, and writes:
 *   apps/web/generated/curriculum.json   public lessons + exercises (no tests, no solutions)
 *   apps/web/generated/solutions.json    reference solutions (server-only, gated by an attempt)
 *   apps/runner/generated/registry.json  hidden tests + limits (runner-only)
 *
 * `--check` validates without writing.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parse as parseYaml } from 'yaml';
import type { LessonRelease, PublicCurriculum, PublicExercise, PublicLesson, PublicTrack, ReferenceSolution, RegistryExercise, RunnerRegistry } from '../../packages/shared/src/curriculum.ts';
import { exerciseFingerprint, loadVerificationRecord } from './verification.ts';
import {
  EDITABLE_FILE, FILE_EXT, HIDDEN_TEST_FILE, TRACK_LANGUAGE, TRACK_PREFIX,
  exerciseBodySchema, exerciseSchema, lessonFrontmatterSchema, lessonStructuredSchema, trackSchema,
} from './schema.ts';
import { parseList, parseReview, parseTraces, splitSections } from './markdown.ts';
import { extractTestNames } from './test-names.ts';

const ROOT = resolve(import.meta.dirname, '../..');
const CURRICULUM = join(ROOT, 'curriculum');
const TRACK_ORDER = ['typescript', 'go', 'rust', 'nestjs'] as const;
const KIND_ORDER = ['guided', 'challenge', 'debug'] as const;
const DEFAULT_LIMITS = { go: { timeoutMs: 20_000, memoryMb: 512 }, rust: { timeoutMs: 25_000, memoryMb: 512 }, typescript: { timeoutMs: 20_000, memoryMb: 512 } };

const errors: string[] = [];
const fail = (where: string, message: string) => errors.push(`${where}: ${message}`);

function splitFrontmatter(source: string, where: string): { data: unknown; body: string } {
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source);
  if (!match) { fail(where, 'missing YAML frontmatter'); return { data: {}, body: source }; }
  try {
    return { data: parseYaml(match[1]), body: match[2].trim() };
  } catch (error) {
    fail(where, `invalid frontmatter: ${(error as Error).message.split('\n')[0]}`);
    return { data: {}, body: match[2].trim() };
  }
}

/** Sections of lesson.md that are rendered as interactive blocks rather than prose. */
const STRUCTURED = ['Objectives', 'Recall before reading', 'Trace before running', 'Explain-back', 'Review'];
const REQUIRED_PROSE = ['Why this matters', 'Explanation', 'Worked example', 'Guided practice', 'Common mistakes'];

function parseLessonBody(body: string, where: string) {
  const { sections } = splitSections(body);
  const get = (heading: string) => sections.find(s => s.heading === heading)?.content ?? '';
  for (const heading of REQUIRED_PROSE) {
    if (!sections.some(s => s.heading === heading || s.heading.startsWith(`${heading}:`) || s.heading.startsWith(`${heading}s`))) fail(where, `missing "## ${heading}" section`);
  }
  for (const heading of STRUCTURED) if (!sections.some(s => s.heading === heading)) fail(where, `missing "## ${heading}" section`);
  const prose = sections.filter(s => !STRUCTURED.includes(s.heading)).map(s => `## ${s.heading}\n\n${s.content}`).join('\n\n');
  const structured = lessonStructuredSchema.safeParse({
    objectives: parseList(get('Objectives')),
    recall: parseList(get('Recall before reading')),
    trace: parseTraces(get('Trace before running')),
    explainBack: parseList(get('Explain-back')),
    review: parseReview(get('Review')),
  });
  if (!structured.success) {
    fail(where, structured.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; '));
    return undefined;
  }
  return { prose, ...structured.data };
}

function parseExercise(source: string, where: string) {
  const { data, body } = splitFrontmatter(source, where);
  const meta = exerciseSchema.safeParse(data);
  if (!meta.success) { fail(where, meta.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; ')); return undefined; }
  const { preamble, sections } = splitSections(body);
  const parsed = exerciseBodySchema.safeParse({
    instructions: preamble,
    hints: parseList(sections.find(s => s.heading === 'Hints')?.content ?? ''),
    successFeedback: sections.find(s => s.heading === 'On success')?.content ?? '',
    solutionNotes: sections.find(s => s.heading === 'Solution notes')?.content ?? '',
  });
  if (!parsed.success) { fail(where, parsed.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; ')); return undefined; }
  return { ...meta.data, ...parsed.data };
}

function read(path: string): string { return readFileSync(path, 'utf8'); }

export function buildCurriculum() {
  const curriculum: PublicCurriculum = { generatedAt: new Date().toISOString(), tracks: [], lessons: [] };
  const registry: RunnerRegistry = { generatedAt: curriculum.generatedAt, exercises: {} };
  const solutions: Record<string, ReferenceSolution> = {};
  const verification = loadVerificationRecord();
  const lessonTitles = new Map<string, string>();
  const pendingPrereqs: { lesson: PublicLesson; ids: string[] }[] = [];

  for (const trackId of TRACK_ORDER) {
    const trackDir = join(CURRICULUM, trackId);
    const trackPath = join(trackDir, 'track.yaml');
    if (!existsSync(trackPath)) { fail(trackId, 'missing track.yaml'); continue; }
    const parsedTrack = trackSchema.safeParse(parseYaml(read(trackPath)));
    if (!parsedTrack.success) { fail(trackPath, parsedTrack.error.message); continue; }
    const track = parsedTrack.data;
    if (track.id !== trackId) fail(trackPath, `id ${track.id} does not match folder ${trackId}`);
    const language = TRACK_LANGUAGE[trackId];
    const prefix = TRACK_PREFIX[trackId];

    const publicTrack: PublicTrack = {
      id: trackId, name: track.name, description: track.description, audience: track.audience, color: track.color, language,
      completionStandard: track.completionStandard, roadmap: [], plannedLessonCount: 0,
      writtenLessonCount: 0, runnerVerifiedLessonCount: 0, publishedLessonCount: 0,
    };
    const roadmapSlugs = new Set<string>();
    // A track may open with an orientation lesson 00 (e.g. "Reading Go code"); numbering is contiguous from there.
    const firstNumber = Number(track.units[0]?.lessons[0]?.slug.slice(0, 2) ?? 1);
    if (firstNumber !== 0 && firstNumber !== 1) fail(trackPath, 'the first lesson must be numbered 00 or 01');
    let expectedNumber = firstNumber;
    for (const unit of track.units) {
      for (const entry of unit.lessons) {
        const number = Number(entry.slug.slice(0, 2));
        if (number !== expectedNumber) fail(trackPath, `lesson ${entry.slug} is out of sequence (expected ${String(expectedNumber).padStart(2, '0')})`);
        expectedNumber += 1;
        roadmapSlugs.add(entry.slug);
        publicTrack.roadmap.push({ number, slug: entry.slug, title: entry.title, unit: unit.title, state: 'outlined' });
      }
    }
    publicTrack.plannedLessonCount = publicTrack.roadmap.length;

    const lessonDirs = readdirSync(trackDir).filter(name => statSync(join(trackDir, name)).isDirectory()).sort();
    for (const slug of lessonDirs) {
      const where = `${trackId}/${slug}`;
      if (!roadmapSlugs.has(slug)) { fail(where, 'lesson folder is not listed in track.yaml'); continue; }
      const roadmapEntry = publicTrack.roadmap.find(item => item.slug === slug)!;
      const lessonPath = join(trackDir, slug, 'lesson.md');
      if (!existsSync(lessonPath)) { fail(where, 'missing lesson.md'); continue; }
      const { data, body } = splitFrontmatter(read(lessonPath), where);
      const fm = lessonFrontmatterSchema.safeParse(data);
      if (!fm.success) { fail(where, fm.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; ')); continue; }
      const expectedId = `${prefix}-${slug.slice(0, 2)}`;
      if (fm.data.id !== expectedId) fail(where, `lesson id must be ${expectedId}`);
      const content = parseLessonBody(body, where);
      if (!content) continue;
      if (content.prose.length < 2500) fail(where, `lesson prose is too short (${content.prose.length} chars) — lessons must teach, not summarise`);

      const lesson: PublicLesson = {
        id: fm.data.id, track: trackId, number: roadmapEntry.number, slug, title: fm.data.title, unit: roadmapEntry.unit,
        minutes: fm.data.minutes, prerequisites: [], objectives: content.objectives, recall: content.recall, body: content.prose,
        release: { authoring: fm.data.status, ideConnected: false, runnerVerified: false, state: 'draft' },
        trace: content.trace, explainBack: content.explainBack, review: content.review, exercises: [],
      };

      const exerciseDirs = readdirSync(join(trackDir, slug))
        .filter(name => statSync(join(trackDir, slug, name)).isDirectory())
        .sort((a, b) => KIND_ORDER.indexOf(a.replace(/-\d+$/, '') as never) - KIND_ORDER.indexOf(b.replace(/-\d+$/, '') as never) || a.localeCompare(b));
      for (const dirName of exerciseDirs) {
        const exWhere = `${where}/${dirName}`;
        const dir = join(trackDir, slug, dirName);
        const metaPath = join(dir, 'exercise.md');
        if (!existsSync(metaPath)) { fail(exWhere, 'missing exercise.md'); continue; }
        const parsedExercise = parseExercise(read(metaPath), exWhere);
        if (!parsedExercise) continue;
        const meta = { data: parsedExercise };
        if (!dirName.startsWith(meta.data.kind)) fail(exWhere, `folder name must start with its kind (${meta.data.kind})`);
        if (meta.data.crates.length && language !== 'rust') fail(exWhere, 'crates are only supported for Rust exercises');
        const ext = FILE_EXT[language];
        const starterPath = join(dir, `starter.${ext}`);
        const solutionPath = join(dir, `solution.${ext}`);
        const testPath = join(dir, HIDDEN_TEST_FILE[language]);
        if (![starterPath, solutionPath, testPath].every(existsSync)) { fail(exWhere, `requires starter.${ext}, solution.${ext} and ${HIDDEN_TEST_FILE[language]}`); continue; }
        const starter = read(starterPath);
        const solution = read(solutionPath);
        const tests = read(testPath);
        if (starter.trim() === solution.trim()) fail(exWhere, 'starter is identical to the solution');
        const testNames = extractTestNames(language, tests);
        if (testNames.length < 2) fail(exWhere, `needs at least two hidden tests (found ${testNames.length})`);
        if (new Set(testNames).size !== testNames.length) fail(exWhere, 'duplicate test names');

        const id = `${fm.data.id}-${dirName}`;
        if (registry.exercises[id]) fail(exWhere, `duplicate exercise id ${id}`);
        const editableFile = EDITABLE_FILE[language];
        const fingerprint = exerciseFingerprint({ starter, solution, tests, crates: meta.data.crates });
        const publicExercise: PublicExercise = {
          id, lessonId: lesson.id, track: trackId, kind: meta.data.kind, title: meta.data.title, language, editableFile,
          instructions: meta.data.instructions, hints: meta.data.hints, starter, testNames, successFeedback: meta.data.successFeedback.trim(),
          runnerVerified: verification[id]?.fingerprint === fingerprint,
        };
        lesson.exercises.push(publicExercise);
        registry.exercises[id] = {
          id, track: trackId, language, editableFile, testFiles: { [HIDDEN_TEST_FILE[language]]: tests }, testNames,
          crates: meta.data.crates,
          limits: { ...DEFAULT_LIMITS[language], ...meta.data.limits },
        } satisfies RegistryExercise;
        solutions[id] = { code: solution, notes: meta.data.solutionNotes };
      }
      if (lesson.exercises.length === 0) fail(where, 'a published lesson must have at least one IDE exercise');
      if (!lesson.exercises.some(e => e.kind === 'challenge')) fail(where, 'a published lesson needs an independent challenge exercise');
      if (!lesson.exercises.some(e => e.kind === 'debug')) fail(where, 'a published lesson needs a debugging exercise');

      const ideConnected = lesson.exercises.length > 0;
      const runnerVerified = ideConnected && lesson.exercises.every(e => e.runnerVerified);
      const reviewed = fm.data.status === 'reviewed';
      const release: LessonRelease = {
        authoring: fm.data.status, ideConnected, runnerVerified,
        state: reviewed && runnerVerified ? 'published' : reviewed ? 'reviewed' : runnerVerified ? 'runner-verified' : ideConnected ? 'ide-connected' : 'draft',
      };
      lesson.release = release;
      roadmapEntry.state = release.state;
      roadmapEntry.lessonId = lesson.id;
      publicTrack.writtenLessonCount += 1;
      if (runnerVerified) publicTrack.runnerVerifiedLessonCount += 1;
      if (release.state === 'published') publicTrack.publishedLessonCount += 1;
      lessonTitles.set(lesson.id, lesson.title);
      pendingPrereqs.push({ lesson, ids: fm.data.prerequisites });
      curriculum.lessons.push(lesson);
    }
    curriculum.tracks.push(publicTrack);
  }

  for (const { lesson, ids } of pendingPrereqs) {
    for (const id of ids) {
      const title = lessonTitles.get(id);
      if (!title) fail(lesson.id, `prerequisite ${id} is not a published lesson`);
      else lesson.prerequisites.push({ id, title });
    }
  }
  return { curriculum, registry, solutions };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename);
if (isMain) {
  const { curriculum, registry, solutions } = buildCurriculum();
  if (errors.length) {
    console.error(`Curriculum validation failed with ${errors.length} error(s):`);
    for (const error of errors) console.error(`  - ${error}`);
    process.exit(1);
  }
  const exerciseCount = Object.keys(registry.exercises).length;
  for (const track of curriculum.tracks) {
    console.log(`${track.name.padEnd(11)} ${String(track.writtenLessonCount).padStart(3)} / ${track.plannedLessonCount} written · ${track.runnerVerifiedLessonCount} runner-verified · ${track.publishedLessonCount} published (reviewed)`);
  }
  const unverified = curriculum.lessons.flatMap(l => l.exercises).filter(e => !e.runnerVerified).map(e => e.id);
  if (unverified.length) console.log(`Not yet runner-verified (run npm run verify:exercises): ${unverified.join(', ')}`);
  console.log(`${exerciseCount} exercises registered`);
  if (!process.argv.includes('--check')) {
    const out = (path: string, value: unknown) => { mkdirSync(resolve(path, '..'), { recursive: true }); writeFileSync(path, JSON.stringify(value)); };
    out(join(ROOT, 'apps/web/generated/curriculum.json'), curriculum);
    out(join(ROOT, 'apps/web/generated/solutions.json'), solutions);
    out(join(ROOT, 'apps/runner/generated/registry.json'), registry);
    console.log('Wrote apps/web/generated/{curriculum,solutions}.json and apps/runner/generated/registry.json');
  }
}
