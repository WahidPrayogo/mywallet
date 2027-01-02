/* Service worker untuk myWallet: cache aset statis agar ringan & tetap bisa dibuka offline. */
const CACHE = 'mywallet-v15';
const PRECACHE = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/apple-touch-icon.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(PRECACHE).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Jangan cache request lintas origin kecuali font Google atau CDN skrip Supabase
  const isSame = url.origin === self.location.origin;
  const isFontOrCdn = /(^|\.)fonts\.(googleapis|gstatic)\.com$|cdn\.jsdelivr\.net$/.test(url.hostname);
  if (!isSame && !isFontOrCdn) return;

  // Jangan pernah cache API Supabase atau sw.js sendiri
  if (url.pathname === '/sw.js' || /\.supabase\.co$/.test(url.hostname)) return;

  // Navigasi HTML, config.js, bundle build, JS, dan CSS: network-first dengan fallback cache
  if (req.mode === 'navigate' || url.pathname === '/config.js' || url.pathname === '/index.html' || /^\/(build|js|css)\//.test(url.pathname)) {
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then(cache => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then(m => m || (req.mode === 'navigate' ? caches.match('/index.html') : undefined)))
    );
    return;
  }

  // Aset statis (CSS, JS, bundle, gambar, ikon, font): stale-while-revalidate
  event.respondWith(
    caches.match(req).then(cached => {
      const net = fetch(req).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(cache => cache.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => cached);
      return cached || net;
    })
  );
});
