/* Laboratorium A PRO PWA service worker — 2026-12-14-r2 */
'use strict';

const BUILD_ID = '2026-12-14-r2';
const CACHE_PREFIX = 'apro-pwa-';
const CACHE_NAME = CACHE_PREFIX + BUILD_ID;
const APP_SCOPE = new URL(self.registration.scope);
const APP_ROOT_URL = APP_SCOPE.href;
const INDEX_URL = new URL('index.html', APP_SCOPE).href;
const MANIFEST_URL = new URL('manifest.json', APP_SCOPE).href;
const APPLE_ICON_URL = new URL('apple-touch-icon.png', APP_SCOPE).href;
const ICON_URLS = [
  new URL('icons/favicon-32.png', APP_SCOPE).href,
  new URL('icons/icon-192.png', APP_SCOPE).href,
  new URL('icons/icon-512.png', APP_SCOPE).href,
  new URL('icons/icon-192-maskable.png', APP_SCOPE).href,
  new URL('icons/icon-512-maskable.png', APP_SCOPE).href
];
const STATIC_ASSETS = [MANIFEST_URL, APPLE_ICON_URL, ...ICON_URLS];
const CACHEABLE_ASSETS = new Set(STATIC_ASSETS);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Ambil HTML hanya sekali dari server, lalu simpan untuk URL folder dan index.html.
    const appRequest = new Request(APP_ROOT_URL, {cache: 'reload'});
    const appResponse = await fetch(appRequest);
    if (!appResponse.ok) throw new Error('Gagal menyiapkan index aplikasi (' + appResponse.status + ')');
    await cache.put(APP_ROOT_URL, appResponse.clone());
    await cache.put(INDEX_URL, appResponse.clone());

    // Manifest dan ikon harus tersedia agar instalasi Android/iOS dapat dikenali.
    for (const url of STATIC_ASSETS) {
      const response = await fetch(new Request(url, {cache: 'reload'}));
      if (!response.ok) throw new Error('Gagal menyiapkan aset PWA: ' + url + ' (' + response.status + ')');
      await cache.put(url, response.clone());
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.map(name => {
      // Hapus cache versi A PRO yang lama; cache milik aplikasi lain dibiarkan.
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
    // Navigasi selalu mencoba HTML terbaru; cache hanya menjadi cadangan ketika offline.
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

async function networkFirstAsset(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request, {cache: 'no-store'});
    if (response && response.ok) await cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw error;
  }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== APP_SCOPE.origin || !url.pathname.startsWith(APP_SCOPE.pathname)) return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirstNavigation(request));
    return;
  }
  if (CACHEABLE_ASSETS.has(url.href.split('#')[0].split('?')[0])) {
    event.respondWith(networkFirstAsset(request));
  }
  // Supabase, autentikasi, transaksi, CDN, dan data aplikasi tidak disimpan ke cache SW.
});
