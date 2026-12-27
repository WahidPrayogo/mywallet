import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const AUTH = 'views/auth.html';
const VIEWS = [
  'views/home.html',
  'views/transaksi.html',
  'views/pengaturan.html',
  'views/anggaran.html',
  'views/target-detail.html',
  'views/target.html',
  'views/plan.html',
  'views/statistik.html',
  'views/wallet.html',
  'views/wallet-detail.html',
  'views/detail-transaksi.html'
];
const OVERLAYS = [
  'overlays/form-transaksi.html',
  'overlays/urutan-wallet.html',
  'overlays/aksi-wallet.html',
  'overlays/picker.html',
  'overlays/form-generik.html',
  'overlays/form-wallet.html',
  'overlays/konfirmasi.html',
  'overlays/toast.html'
];
const SCRIPTS = [
  'js/mascot.js',
  'js/core.js',
  'js/ikon.js',
  'js/api.js',
  'js/health.js',
  'js/goal-sheet.js',
  'js/transaksi.js',
  'js/statistik.js',
  'js/anggaran.js',
  'js/target.js',
  'js/target-detail.js',
  'js/plan.js',
  'js/pengaturan.js',
  'js/wallet.js',
  'js/picker.js',
  'js/detail.js',
  'js/form.js',
  'js/router.js',
  'js/home.js',
  'js/auth.js',
  'js/overlays.js',
  'js/main.js'
];

await mkdir('build', { recursive: true });

const [authHtml, viewHtmls, overlayHtmls, scriptSources] = await Promise.all([
  readFile(AUTH, 'utf8'),
  Promise.all(VIEWS.map(f => readFile(f, 'utf8'))),
  Promise.all(OVERLAYS.map(f => readFile(f, 'utf8'))),
  Promise.all(SCRIPTS.map(f => readFile(f, 'utf8')))
]);

const partialsPayload = {
  auth: authHtml,
  views: viewHtmls.join('\n'),
  overlays: overlayHtmls.join('\n')
};
const partialsJs = `window.__PARTIALS__=${JSON.stringify(partialsPayload)};\n`;
const bundleJs = scriptSources.map((src, i) => `/* === ${SCRIPTS[i]} === */\n${src}`).join('\n;\n') + '\n';

const hash = createHash('sha256')
  .update(partialsJs)
  .update(bundleJs)
  .digest('hex')
  .slice(0, 10);

await Promise.all([
  writeFile('build/partials.js', partialsJs, 'utf8'),
  writeFile('build/app.bundle.js', bundleJs, 'utf8'),
  writeFile('build/version.json', JSON.stringify({ hash }, null, 2) + '\n', 'utf8')
]);

console.log(`Built assets (${hash}): partials.js ${(partialsJs.length / 1024).toFixed(1)}KB, app.bundle.js ${(bundleJs.length / 1024).toFixed(1)}KB`);
