/* A PRO PWA Service Worker — 2026-12-14-r5
   HTML network-first; cache fallback hanya saat offline.
   Menghapus cache shell versi sebelumnya tanpa menyentuh cache aplikasi lain,
   localStorage, IndexedDB, Supabase, maupun data pelayanan.
*/
'use strict';

const CACHE_NAME = 'apro-lab-pwa-shell-2026-12-14-r5';
const APP_SCOPE = self.registration.scope;
const INDEX_URL = new URL('index.html', APP_SCOPE).href;
const SHELL_ASSETS = [
  new URL('manifest.webmanifest', APP_SCOPE).href,
  new URL('apple-touch-icon.png', APP_SCOPE).href,
  new URL('icons/favicon-32.png', APP_SCOPE).href,
  new URL('icons/icon-192.png', APP_SCOPE).href,
  new URL('icons/icon-512.png', APP_SCOPE).href,
  new URL('icons/icon-maskable-512.png', APP_SCOPE).href
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.allSettled(SHELL_ASSETS.map(async (url) => {
      try {
        const response = await fetch(new Request(url, { cache: 'reload' }));
        if (response && response.ok) await cache.put(url, response.clone());
      } catch (_) {}
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((key) => {
      if (key.startsWith('apro-lab-pwa-shell-') && key !== CACHE_NAME) {
        return caches.delete(key);
      }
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
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const freshRequest = new Request(request, { cache: 'reload' });
        const response = await fetch(freshRequest);
        if (response && response.ok) {
          await cache.put(INDEX_URL, response.clone());
        }
        return response;
      } catch (_) {
        const cached = await cache.match(request) || await cache.match(INDEX_URL);
        if (cached) return cached;
        return new Response(
          'Koneksi internet tidak tersedia. Hubungkan perangkat ke internet lalu buka kembali Laboratorium A PRO.',
          { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } }
        );
      }
    })());
    return;
  }

  const isShellAsset = SHELL_ASSETS.includes(url.href);
  if (!isShellAsset) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(new Request(request, { cache: 'reload' }));
      if (response && response.ok) await cache.put(request, response.clone());
      return response;
    } catch (_) {
      const cached = await cache.match(request);
      if (cached) return cached;
      return new Response('Aset aplikasi belum tersedia. Periksa koneksi internet.', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }
      });
    }
  })());
});
