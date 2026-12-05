// Regenerate curriculum/<track>/track.yaml from docs/curriculum-architecture.md,
// which is the canonical source for lesson order, titles and units.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../..');
const doc = readFileSync(resolve(root, 'docs/curriculum-architecture.md'), 'utf8');
const meta = {
  typescript: { heading: 'TypeScript', name: 'TypeScript', color: '#3178C6', description: 'Explicit modelling, type-system reasoning, runtime boundaries and async application code.' },
  go: { heading: 'Go', name: 'Go', color: '#00ADD8', description: 'Language fundamentals, explicit errors, the standard library, concurrency and backend systems.' },
  rust: { heading: 'Rust', name: 'Rust', color: '#D97706', description: 'Ownership, borrowing, lifetimes, safe systems programming, async and performance.' },
  nestjs: { heading: 'NestJS', name: 'NestJS', color: '#E0234E', description: 'Framework internals, dependency injection, API architecture, persistence, security and operations.' },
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
  let yaml = `# Generated from docs/curriculum-architecture.md by scripts/curriculum/sync-roadmap.mjs — do not edit by hand.\nid: ${id}\nname: ${m.name}\ndescription: ${JSON.stringify(m.description)}\ncolor: "${m.color}"\ncompletionStandard: ${JSON.stringify(standard)}\nunits:\n`;
  for (const u of units) {
    yaml += `  - title: ${JSON.stringify(u.title)}\n    lessons:\n`;
    for (const l of u.lessons) yaml += `      - { slug: ${String(l.n).padStart(2, '0')}-${slug(l.title)}, title: ${JSON.stringify(l.title)} }\n`;
  }
  writeFileSync(resolve(root, `curriculum/${id}/track.yaml`), yaml);
  console.log(`${id}: ${units.reduce((n, u) => n + u.lessons.length, 0)} lessons in ${units.length} units`);
}
