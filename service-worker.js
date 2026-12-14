/* A PRO PWA Service Worker — 2026-12-14-r7
   Cached-first navigation makes launches fast; fresh HTML replaces the cache in background.
   Only the app shell and install icons are cached. Supabase/API traffic is not intercepted.
*/
'use strict';

const BUILD = '2026-12-14-r7';
const CACHE_PREFIX = 'apro-lab-pwa-shell-';
const CACHE_NAME = CACHE_PREFIX + BUILD;
const APP_SCOPE = self.registration.scope;
const APP_URL = new URL('./', APP_SCOPE).href;
const OFFLINE_MESSAGE = 'Koneksi internet tidak tersedia. Hubungkan perangkat ke internet lalu buka kembali Laboratorium A PRO.';

const VERSIONED_ASSETS = [
  './manifest.webmanifest?v=' + BUILD,
  './apple-touch-icon.png?v=' + BUILD,
  './icons/favicon.ico?v=' + BUILD,
  './icons/favicon-32.png?v=' + BUILD,
  './icons/icon-192.png?v=' + BUILD,
  './icons/icon-512.png?v=' + BUILD,
  './icons/icon-maskable-512.png?v=' + BUILD
].map((path) => new URL(path, APP_SCOPE).href);

async function cacheResponse(cache, url, response) {
  if (response && response.ok && (response.type === 'basic' || response.type === 'default')) {
    try { await cache.put(url, response.clone()); } catch (_) {}
  }
  return response;
}

async function refreshAppDocument(cache, request) {
  // Network refresh runs after cached content has already been returned to the user.
  const response = await fetch(request.url, { cache: 'no-cache', credentials: 'same-origin', redirect: 'follow' });
  if (response && response.ok) {
    await cacheResponse(cache, APP_URL, response);
  }
  return response;
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Pre-cache install metadata/icons without allowing one missing optional asset to block install.
    await Promise.all(VERSIONED_ASSETS.map(async (url) => {
      try {
        const response = await fetch(url, { cache: 'no-cache' });
        await cacheResponse(cache, url, response);
      } catch (_) {}
    }));
    // Install a fresh HTML shell when online; the worker can still install if offline.
    try {
      const response = await fetch(APP_URL, { cache: 'no-cache' });
      await cacheResponse(cache, APP_URL, response);
    } catch (_) {}
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((key) => {
      if (key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME) return caches.delete(key);
      return Promise.resolve(false);
    }));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (!request || request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // Never intercept Supabase/CDN requests.

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(APP_URL);
      if (cached) {
        event.waitUntil(refreshAppDocument(cache, request).catch(() => {}));
        return cached;
      }
      try {
        return await refreshAppDocument(cache, request);
      } catch (_) {
        return new Response(OFFLINE_MESSAGE, {
          status: 503,
          headers: {'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}
        });
      }
    })());
    return;
  }

  const isInstallAsset = url.pathname.endsWith('/manifest.webmanifest')
    || url.pathname.endsWith('/apple-touch-icon.png')
    || /\/(?:icons)\/[A-Za-z0-9._-]+\.(?:png|ico)$/.test(url.pathname);
  if (!isInstallAsset) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) {
      event.waitUntil(fetch(request, {cache:'no-cache'}).then((response) => cacheResponse(cache, request, response)).catch(() => {}));
      return cached;
    }
    try {
      const response = await fetch(request);
      await cacheResponse(cache, request, response);
      return response;
    } catch (_) {
      return new Response('Aset instalasi belum tersedia. Periksa koneksi internet.', {
        status: 503,
        headers: {'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}
      });
    }
  })());
});
