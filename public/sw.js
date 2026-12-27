// Works offline after the first visit. Pages and code come fresh when online; photos and fonts from the cache.
// Raise VERSION when a photo, font or icon changes.
const VERSION = 'mm-2';
const PHOTOS = ['aurora', 'beach', 'clouds', 'cosmos', 'above', 'moon', 'milkyway', 'fuji', 'pines', 'peaks'];
const FILES = ['./', 'app.css', 'js/app.js', 'js/quotes.js', ...['literata-latin-500-italic', 'lora-latin-500-normal', 'figtree-latin-400-normal', 'figtree-latin-500-normal', 'figtree-latin-600-normal'].map(f => `fonts/${f}.woff2`), 'icons/flower.svg', 'manifest.webmanifest', ...PHOTOS.map(p => `photos/${p}.webp`)];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.endsWith('.mp3')) return;
  const still = /\.(webp|woff2|png|svg)$/.test(url.pathname);
  const fresh = () => fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(VERSION).then(c => c.put(e.request, copy))); } return r; });
  e.respondWith(still ? caches.match(e.request).then(r => r || fresh()) : fresh().catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
