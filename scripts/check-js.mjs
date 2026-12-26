import { execFileSync } from 'node:child_process';
import { readdirSync, existsSync } from 'node:fs';

const files = [
  'server.js',
  'sw.js',
  ...readdirSync('js').filter(f => f.endsWith('.js')).map(f => `js/${f}`),
  ...readdirSync('scripts').filter(f => f.endsWith('.mjs') || f.endsWith('.js')).map(f => `scripts/${f}`)
];
if (existsSync('build/app.bundle.js')) files.push('build/app.bundle.js');
if (existsSync('build/partials.js')) files.push('build/partials.js');

for (const file of files) {
  execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
}
console.log(`JS syntax OK (${files.length} files)`);
