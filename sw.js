/* Moonlight Elixirs — Atomic Cache-First Offline Service Worker
 * Launches instantaneously offline or on flaky Wi-Fi; updates cleanly via SW lifecycle.
 * Uses Network-First on localhost/127.0.0.1 so local development edits reflect immediately.
 */

const CACHE_PREFIX = 'moonlight-elixirs-';
const CACHE_VERSION = 'v17';
const CACHE_NAME = `${CACHE_PREFIX}${CACHE_VERSION}`;
const FETCH_TIMEOUT_MS = 2500;
const IS_LOCAL_DEV = self.location.hostname === 'localhost' || self.location.hostname === '127.0.0.1';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/tokens.css',
  './css/layout.css',
  './css/bottles.css',
  './js/ui/theme-boot.js',
  './js/engine/rules.js',
  './js/engine/solver.js',
  './js/engine/levels.js',
  './js/engine/generator.js',
  './js/engine/worker.js',
  './js/audio/sound.js',
  './js/ui/renderer.js',
  './js/ui/app.js',
  './assets/icons/icon.svg',
  './assets/icons/apple-touch-icon.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
];

function fetchWithTimeout(request, timeoutMs = FETCH_TIMEOUT_MS) {
  if (typeof AbortController !== 'function') {
    return fetch(request);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(request, { signal: controller.signal }).finally(() => clearTimeout(timer));
}

let cachedCorePaths = null;
function getCoreAssetPaths() {
  if (!cachedCorePaths) {
    cachedCorePaths = new Set(CORE_ASSETS.map((p) => new URL(p, self.registration.scope).pathname));
  }
  return cachedCorePaths;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS.map((asset) => new Request(asset, { cache: 'reload' }))))
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

function networkFirst(event, url, isNavigate, corePaths) {
  return fetchWithTimeout(event.request)
    .then((response) => {
      if (response && response.ok && response.type === 'basic') {
        if (corePaths.has(url.pathname) && url.search === '') {
          const copy = response.clone();
          event.waitUntil(
            caches
              .open(CACHE_NAME)
              .then((cache) => cache.put(event.request, copy))
              .catch(() => {})
          );
        }
        return response;
      }
      if (response && !response.ok) {
        return caches
          .match(event.request, { ignoreSearch: isNavigate })
          .then((cached) => cached || (isNavigate ? caches.match('./index.html') : null))
          .then((fallback) => fallback || response);
      }
      return response;
    })
    .catch(() =>
      caches
        .match(event.request, { ignoreSearch: isNavigate })
        .then((cached) => cached || (isNavigate ? caches.match('./index.html') : Response.error()))
    );
}

function cacheFirst(event, url, isNavigate, corePaths) {
  return caches.match(event.request, { ignoreSearch: isNavigate }).then((cached) => {
    if (cached) return cached;
    return fetchWithTimeout(event.request)
      .then((response) => {
        if (response && response.ok && response.type === 'basic') {
          if (corePaths.has(url.pathname) && url.search === '') {
            const copy = response.clone();
            event.waitUntil(
              caches
                .open(CACHE_NAME)
                .then((cache) => cache.put(event.request, copy))
                .catch(() => {})
            );
          }
          return response;
        }
        if (isNavigate) {
          return caches.match('./index.html').then((fallback) => fallback || response);
        }
        return response;
      })
      .catch(() => (isNavigate ? caches.match('./index.html') : Response.error()));
  });
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  let url;
  try {
    url = new URL(event.request.url);
  } catch (_) {
    return;
  }

  const scopePath = new URL(self.registration.scope).pathname;
  if (
    (url.protocol !== 'http:' && url.protocol !== 'https:') ||
    url.origin !== self.location.origin ||
    !url.pathname.startsWith(scopePath)
  ) {
    return;
  }

  const isNavigate = event.request.mode === 'navigate';
  const corePaths = getCoreAssetPaths();

  event.respondWith(
    IS_LOCAL_DEV
      ? networkFirst(event, url, isNavigate, corePaths)
      : cacheFirst(event, url, isNavigate, corePaths)
  );
});
