const express = require('express');
const path = require('node:path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const ROOT = __dirname;

const PUBLIC_DIRS = ['css', 'js', 'views', 'overlays', 'img', 'build', 'icons'];

app.disable('x-powered-by');

for (const dir of PUBLIC_DIRS) {
  app.use(`/${dir}`, express.static(path.join(ROOT, dir)));
}

app.get('/config.js', (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(ROOT, 'config.js'));
});

app.get('/manifest.webmanifest', (_req, res) => {
  res.type('application/manifest+json');
  res.sendFile(path.join(ROOT, 'manifest.webmanifest'));
});

app.get('/sw.js', (_req, res) => {
  res.setHeader('Service-Worker-Allowed', '/');
  res.setHeader('Cache-Control', 'no-cache');
  res.type('application/javascript');
  res.sendFile(path.join(ROOT, 'sw.js'));
});

app.get('/index.html', (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(ROOT, 'index.html'));
});

app.use((req, res) => {
  if (req.method === 'GET' && !path.extname(req.path) && req.accepts('html')) {
    res.setHeader('Cache-Control', 'no-cache');
    return res.sendFile(path.join(ROOT, 'index.html'));
  }
  return res.status(404).end();
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
