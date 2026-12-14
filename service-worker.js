/* A PRO PWA service worker - cache dokumen aplikasi saja; data Supabase tetap memakai jaringan. */
'use strict';
const CACHE_NAME = 'apro-app-shell-v1';
const APP_SHELL_URL = new URL('./index.html', self.registration.scope).href;

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((key) => key.startsWith('apro-app-shell-') && key !== CACHE_NAME)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || request.mode !== 'navigate') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      // Always try the current hosted application first so online updates take effect immediately.
      const response = await fetch(request);
      if (response && response.ok && response.type === 'basic') {
        await cache.put(APP_SHELL_URL, response.clone());
      }
      return response;
    } catch (_) {
      const cached = await cache.match(APP_SHELL_URL);
      if (cached) return cached;
      return new Response(
        'Aplikasi Laboratorium A PRO belum memiliki salinan offline. Sambungkan perangkat ke internet lalu buka kembali aplikasi.',
        { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
      );
    }
  })());
});
