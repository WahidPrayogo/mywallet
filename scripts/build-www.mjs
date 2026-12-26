import { cp, rm, mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const OUT = 'www', W = [400, 500, 600, 700];
await rm(OUT, { recursive: true, force: true });
await mkdir(`${OUT}/vendor`, { recursive: true });

for (const p of ['config.js', 'manifest.webmanifest', 'sw.js', 'css', 'js', 'build', 'icons', 'views', 'overlays', 'img'])
  if (existsSync(p)) await cp(p, `${OUT}/${p}`, { recursive: true });

await cp('node_modules/@supabase/supabase-js/dist/umd/supabase.js', `${OUT}/vendor/supabase.js`);
for (const w of W)
  await cp(`node_modules/@fontsource/inter/files/inter-latin-${w}-normal.woff2`, `${OUT}/vendor/inter-${w}.woff2`);

await writeFile(`${OUT}/css/fonts.css`, W.map(w =>
  `@font-face{font-family:Inter;font-style:normal;font-weight:${w};font-display:swap;src:url(../vendor/inter-${w}.woff2) format('woff2')}`).join('\n'));

let html = await readFile('index.html', 'utf8');
html = html
  .replace(/^.*fonts\.(googleapis|gstatic)\.com.*\n/gm, '')
  .replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase\/supabase-js@[\d.]+\/dist\/umd\/supabase\.js/, 'vendor/supabase.js')
  .replace('<link rel="stylesheet" href="css/tailwind.css', '<link rel="stylesheet" href="css/fonts.css">\n<link rel="stylesheet" href="css/tailwind.css');
await writeFile(`${OUT}/index.html`, html);
console.log('www siap');
