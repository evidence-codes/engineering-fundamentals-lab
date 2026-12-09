// Regenerate curriculum/<track>/track.yaml from docs/curriculum-architecture.md,
// which is the canonical source for lesson order, titles and units.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../..');
const doc = readFileSync(resolve(root, 'docs/curriculum-architecture.md'), 'utf8');
const meta = {
  typescript: { heading: 'TypeScript', name: 'TypeScript', color: '#3178C6', description: 'Explicit modelling, type-system reasoning, runtime boundaries and async application code.', audience: 'Developers who already write JavaScript or TypeScript for real applications. It assumes you are comfortable with variables, functions, objects, arrays, modules and async/await, and concentrates on modelling with the type system and checking data at runtime boundaries. It is not a first programming course.' },
  go: { heading: 'Go', name: 'Go', color: '#00ADD8', description: 'Language fundamentals, explicit errors, the standard library, concurrency and backend systems.', audience: 'Developers who already write JavaScript or TypeScript. No prior Go is assumed: lesson 0 is a phrasebook that translates every piece of Go syntax the early lessons use from its TypeScript equivalent, and later lessons explain new syntax when it first appears. It is not a first programming course: if variables, functions, loops, arrays and objects are new to you, learn those in any language first.' },
  rust: { heading: 'Rust', name: 'Rust', color: '#D97706', description: 'Ownership, borrowing, lifetimes, safe systems programming, async and performance.', audience: 'Developers who already write JavaScript or TypeScript and have done the foundations of the Go track, or have similar experience with a compiled, statically typed language. No prior Rust is assumed. It is not a first programming course.' },
  nestjs: { heading: 'NestJS', name: 'NestJS', color: '#E0234E', description: 'Framework internals, dependency injection, API architecture, persistence, security and operations.', audience: "Developers who build Node.js backends in TypeScript and want to understand what NestJS does underneath. Complete the TypeScript track's foundations first; no prior NestJS is assumed." },
};
const slug = title => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').split('-').slice(0, 6).join('-');

for (const [id, m] of Object.entries(meta)) {
  const start = doc.indexOf(`## ${m.heading} — `);
  const end = doc.indexOf('\n## ', start + 5);
  const section = doc.slice(start, end === -1 ? undefined : end);
  const units = [];
  let unit;
  for (const line of section.split('\n')) {
    const u = /^### Unit \d+: (.+?) \(\d+–\d+\)$/.exec(line);
    if (u) { unit = { title: u[1], lessons: [] }; units.push(unit); continue; }
    const l = /^(\d+)\. (.+)$/.exec(line);
    if (l && unit) unit.lessons.push({ n: Number(l[1]), title: l[2].replace(/`/g, '').trim() });
  }
  const standard = /\*\*Capstone standard:\*\* (.+)/.exec(section)[1];
  let yaml = `# Generated from docs/curriculum-architecture.md by scripts/curriculum/sync-roadmap.mjs — do not edit by hand.\nid: ${id}\nname: ${m.name}\ndescription: ${JSON.stringify(m.description)}\naudience: ${JSON.stringify(m.audience)}\ncolor: "${m.color}"\ncompletionStandard: ${JSON.stringify(standard)}\nunits:\n`;
  for (const u of units) {
    yaml += `  - title: ${JSON.stringify(u.title)}\n    lessons:\n`;
    for (const l of u.lessons) yaml += `      - { slug: ${String(l.n).padStart(2, '0')}-${slug(l.title)}, title: ${JSON.stringify(l.title)} }\n`;
  }
  writeFileSync(resolve(root, `curriculum/${id}/track.yaml`), yaml);
  console.log(`${id}: ${units.reduce((n, u) => n + u.lessons.length, 0)} lessons in ${units.length} units`);
}
