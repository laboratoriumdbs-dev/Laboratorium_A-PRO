/* A PRO service worker: cache-while-revalidate untuk halaman aplikasi.
   Cache lama dipertahankan sampai HTML terbaru berhasil disimpan.
   Tidak menyimpan/mengubah data Supabase, form, hasil pemeriksaan, atau dokumen pengguna. */
'use strict';

const APRO_CACHE_PREFIX = 'apro-shell-';
const APRO_CACHE_NAME = APRO_CACHE_PREFIX + '20261221-r1';
const APRO_SCOPE_URL = new URL(self.registration.scope);
const APRO_INDEX_URL = new URL('index.html', APRO_SCOPE_URL).href;

self.addEventListener('install', () => {
  // Worker baru menunggu persetujuan pembaruan dari antarmuka aplikasi.
  // Pada instalasi pertama, browser akan mengaktifkannya tanpa perlu melewati worker lama.
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await self.clients.claim();
    // Cache versi sebelumnya sengaja dipertahankan sebagai fallback hingga HTML baru tersimpan.
  })());
});

async function findCachedPage(request) {
  const cacheNames = (await caches.keys()).filter(name => name.startsWith(APRO_CACHE_PREFIX));
  // Periksa build aktif terlebih dahulu, lalu cache lama sebagai cadangan.
  const ordered = [APRO_CACHE_NAME, ...cacheNames.filter(name => name !== APRO_CACHE_NAME).reverse()];
  for (const name of ordered) {
    const cache = await caches.open(name);
    const exact = await cache.match(request.url, {ignoreSearch: true});
    if (exact) return exact;
    const index = await cache.match(APRO_INDEX_URL, {ignoreSearch: true});
    if (index) return index;
    const root = await cache.match(APRO_SCOPE_URL.href, {ignoreSearch: true});
    if (root) return root;
  }
  return null;
}

async function cleanOldShellCaches() {
  const names = await caches.keys();
  await Promise.all(names
    .filter(name => name.startsWith(APRO_CACHE_PREFIX) && name !== APRO_CACHE_NAME)
    .map(name => caches.delete(name)));
}

async function fetchAndCacheLatest(request) {
  // no-cache meminta validasi ke server, tetapi tetap dapat memanfaatkan respons 304/HTTP cache.
  const response = await fetch(request, {cache: 'no-cache'});
  const contentType = response.headers.get('content-type') || '';
  if (response.ok && contentType.toLowerCase().includes('text/html')) {
    const cache = await caches.open(APRO_CACHE_NAME);
    await cache.put(request, response.clone());
    // Hapus cache build lama hanya setelah salinan HTML baru berhasil disimpan.
    await cleanOldShellCaches();
  }
  return response;
}

async function staleWhileRevalidateNavigation(request, networkPromise) {
  const cached = await findCachedPage(request);
  if (cached) return cached;
  try {
    return await networkPromise;
  } catch (error) {
    const fallback = await findCachedPage(request);
    if (fallback) return fallback;
    return new Response(
      '<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>A PRO Offline</title><body style="font-family:Arial,sans-serif;padding:24px;color:#183b57"><h2>Koneksi internet belum tersedia</h2><p>Halaman aplikasi belum tersimpan pada perangkat ini. Sambungkan internet lalu buka kembali Laboratorium A PRO.</p></body></html>',
      {status: 503, headers: {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store'}}
    );
  }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.mode !== 'navigate') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(APRO_SCOPE_URL.pathname)) return;

  const networkPromise = fetchAndCacheLatest(request);
  // Pembaruan jaringan berjalan di belakang layar tanpa menahan halaman yang sedang dibuka.
  event.waitUntil(networkPromise.then(() => undefined, () => undefined));
  event.respondWith(staleWhileRevalidateNavigation(request, networkPromise));
});
