/* A PRO PWA Service Worker — 2026-12-15-r9
 * Corrected root-level PWA asset paths for the GitHub Pages project site.
 * Supabase/API/CDN traffic is intentionally not intercepted.
 */
'use strict';

const BUILD = '2026-12-15-r9';
const CACHE_PREFIX = 'apro-lab-pwa-shell-';
const CACHE_NAME = CACHE_PREFIX + BUILD;
const APP_SCOPE = new URL('/Laboratorium_A-PRO/', self.location.origin).href;
const APP_DOCUMENT = APP_SCOPE;

// These files are stored at the repository root, not in an /icons/ folder.
const INSTALL_ASSETS = [
  '/Laboratorium_A-PRO/manifest.webmanifest',
  '/Laboratorium_A-PRO/apple-touch-icon-r8.png',
  '/Laboratorium_A-PRO/favicon-r8.ico',
  '/Laboratorium_A-PRO/favicon-32-r8.png',
  '/Laboratorium_A-PRO/icon-192-r8.png',
  '/Laboratorium_A-PRO/icon-512-r8.png',
  '/Laboratorium_A-PRO/icon-maskable-512-r8.png'
].map(path => new URL(path, self.location.origin).href);

const PWA_ASSET_PATTERN = /\/(?:apple-touch-icon-r8\.png|favicon-r8\.ico|favicon-32-r8\.png|icon-192-r8\.png|icon-512-r8\.png|icon-maskable-512-r8\.png)$/;

async function putIfValid(cache, url, response) {
  if (response && response.ok && (response.type === 'basic' || response.type === 'default')) {
    try { await cache.put(url, response.clone()); } catch (_) {}
  }
  return response;
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.all(INSTALL_ASSETS.map(async url => {
      try {
        const response = await fetch(url, { cache: 'reload', credentials: 'same-origin' });
        await putIfValid(cache, url, response);
      } catch (_) {}
    }));
    try {
      const response = await fetch(APP_DOCUMENT, { cache: 'reload', credentials: 'same-origin' });
      await putIfValid(cache, APP_DOCUMENT, response);
    } catch (_) {}
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.map(name =>
      name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME ? caches.delete(name) : Promise.resolve(false)
    ));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (!request || request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith('/Laboratorium_A-PRO/')) return;

  if (request.mode === 'navigate') {
    const refresh = fetch(request, { cache: 'no-cache', credentials: 'same-origin', redirect: 'follow' })
      .then(async response => {
        if (response && response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await putIfValid(cache, APP_DOCUMENT, response);
        }
        return response;
      });

    // Attach the cache-refresh lifetime synchronously to the fetch event.
    event.waitUntil(refresh.then(() => undefined).catch(() => {}));
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(APP_DOCUMENT);
      if (cached) return cached;
      try { return await refresh; }
      catch (_) {
        return new Response('A PRO belum tersedia offline. Hubungkan internet lalu buka kembali aplikasi.', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }
        });
      }
    })());
    return;
  }

  const isPwaAsset = url.pathname.endsWith('/manifest.webmanifest') || PWA_ASSET_PATTERN.test(url.pathname);
  if (!isPwaAsset) return;

  const update = fetch(request, { cache: 'no-cache', credentials: 'same-origin' })
    .then(async response => {
      const cache = await caches.open(CACHE_NAME);
      await putIfValid(cache, request, response);
      return response;
    });

  event.waitUntil(update.then(() => undefined).catch(() => {}));
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) return cached;
    try { return await update; }
    catch (_) {
      return new Response('Aset ikon A PRO belum dapat dimuat.', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }
      });
    }
  })());
});
