/* A PRO PWA Service Worker — 2026-12-14-r4
   Network-first untuk HTML agar versi terbaru dipakai; cache hanya untuk pemulihan
   saat koneksi terputus. Tidak mengintersep API Supabase atau permintaan lintas domain.
*/
'use strict';

const CACHE_NAME = 'apro-lab-pwa-shell-2026-12-14-r6-restore-r4-layout';
const APP_SCOPE = self.registration.scope;
const INDEX_URL = new URL('index.html', APP_SCOPE).href;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    await caches.open(CACHE_NAME);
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
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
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
        const freshRequest = new Request(request, { cache: 'no-store' });
        const response = await fetch(freshRequest);
        if (response && response.ok) {
          await cache.put(INDEX_URL, response.clone());
        }
        return response;
      } catch (error) {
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

  const isInstallAsset = /(?:^|\/)(?:manifest\.webmanifest|apple-touch-icon\.png|icons\/[A-Za-z0-9._-]+\.png)$/.test(url.pathname.replace(APP_SCOPE.replace(self.location.origin, ''), ''))
    || url.pathname.endsWith('/manifest.webmanifest')
    || url.pathname.endsWith('/apple-touch-icon.png')
    || /\/icons\/[A-Za-z0-9._-]+\.png$/.test(url.pathname);
  if (!isInstallAsset) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) {
      fetch(request).then((response) => {
        if (response && response.ok) return cache.put(request, response.clone());
      }).catch(() => {});
      return cached;
    }
    try {
      const response = await fetch(request);
      if (response && response.ok) await cache.put(request, response.clone());
      return response;
    } catch (error) {
      return new Response('Aset aplikasi belum tersedia. Periksa koneksi internet.', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }
      });
    }
  })());
});
