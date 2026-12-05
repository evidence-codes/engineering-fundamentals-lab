// Copy Monaco's AMD build into public/ so the editor is self-hosted (no CDN at runtime).
import { cpSync, existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const pkgDir = dirname(require.resolve('monaco-editor/package.json'));
const version = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8')).version;
const target = join(import.meta.dirname, '..', 'public', 'monaco');
const marker = join(target, `.version-${version}`);
if (!existsSync(marker)) {
  cpSync(join(pkgDir, 'min', 'vs'), join(target, 'vs'), { recursive: true });
  cpSync(join(pkgDir, 'package.json'), marker);
  console.log(`monaco-editor ${version} copied to public/monaco`);
}
