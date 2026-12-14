/* Laboratorium A PRO PWA service worker — 2026-12-14-r3 */
'use strict';

const BUILD_ID = '2026-12-14-r3';
const CACHE_PREFIX = 'apro-pwa-';
const CACHE_NAME = CACHE_PREFIX + BUILD_ID;
const APP_SCOPE = new URL(self.registration.scope);
const APP_ROOT_URL = APP_SCOPE.href;
const INDEX_URL = new URL('index.html', APP_SCOPE).href;

// Keep installation independent of optional icon/manifest fetches. Missing static
// assets must not prevent the new worker from activating; the browser fetches them
// directly and the diagnostic page reports any missing file.
self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.map(name => {
      if (name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME) return caches.delete(name);
      return Promise.resolve(false);
    }));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

async function networkFirstNavigation(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request, {cache: 'no-store'});
    if (response && response.ok) {
      await cache.put(APP_ROOT_URL, response.clone());
      await cache.put(INDEX_URL, response.clone());
    }
    return response;
  } catch (error) {
    const cached = await cache.match(request, {ignoreSearch: true})
      || await cache.match(APP_ROOT_URL)
      || await cache.match(INDEX_URL);
    if (cached) return cached;
    return new Response(
      '<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Laboratorium A PRO</title><body style="font-family:Arial,sans-serif;padding:24px">Aplikasi sedang offline dan halaman belum tersimpan. Sambungkan internet lalu buka kembali Laboratorium A PRO.</body></html>',
      {status: 503, headers: {'Content-Type':'text/html; charset=utf-8'}}
    );
  }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.mode !== 'navigate') return;
  const url = new URL(request.url);
  if (url.origin !== APP_SCOPE.origin || !url.pathname.startsWith(APP_SCOPE.pathname)) return;
  event.respondWith(networkFirstNavigation(request));
});
