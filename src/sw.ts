import { PHOTOS, photoUrl } from './data/photos';

/**
 * Makes the app work offline after the first visit.
 * Pages and code come fresh when online; photos, fonts and icons come from the cache.
 */

declare const self: ServiceWorkerGlobalScope;

/** Raise this when a photo, font or icon changes. */
const CACHE = 'mm-3';

const FONTS = [
  'literata-latin-500-italic',
  'lora-latin-500-normal',
  'figtree-latin-400-normal',
  'figtree-latin-500-normal',
  'figtree-latin-600-normal',
];
const FILES = [
  './',
  'assets/app.js',
  'assets/app.css',
  'manifest.webmanifest',
  'icons/flower.svg',
  ...FONTS.map((name) => `fonts/${name}.woff2`),
  ...PHOTOS.map(({ name }) => photoUrl(name)),
];

async function install(): Promise<void> {
  const cache = await caches.open(CACHE);
  await cache.addAll(FILES);
  await self.skipWaiting();
}

async function activate(): Promise<void> {
  const names = await caches.keys();
  await Promise.all(names.filter((name) => name !== CACHE).map((name) => caches.delete(name)));
  await self.clients.claim();
}

async function fetchAndKeep(request: Request): Promise<Response> {
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(CACHE);
    await cache.put(request, response.clone());
  }
  return response;
}

async function cacheFirst(request: Request): Promise<Response> {
  return (await caches.match(request)) ?? fetchAndKeep(request);
}

async function networkFirst(request: Request): Promise<Response> {
  try {
    return await fetchAndKeep(request);
  } catch {
    const saved = await caches.match(request, { ignoreSearch: true });
    const page = request.mode === 'navigate' ? await caches.match('./') : undefined;
    return saved ?? page ?? Response.error();
  }
}

self.addEventListener('install', (event) => event.waitUntil(install()));
self.addEventListener('activate', (event) => event.waitUntil(activate()));
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  // The music is large and streams in pieces, so it is left to the browser.
  if (request.method !== 'GET' || url.origin !== location.origin || url.pathname.endsWith('.mp3')) return;
  const rarelyChanges = /\.(webp|woff2|png|svg)$/.test(url.pathname);
  event.respondWith(rarelyChanges ? cacheFirst(request) : networkFirst(request));
});
