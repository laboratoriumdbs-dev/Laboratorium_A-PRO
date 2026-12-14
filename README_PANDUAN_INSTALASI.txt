LABORATORIUM A PRO — PAKET PWA UPDATE 2026-12-14-r3

PENTING: ZIP INI SUDAH BERISI FILE DI TINGKAT TERATAS (FLAT).
JANGAN mengunggah ZIP sebagai satu file ke repository GitHub. Ekstrak ZIP ini di komputer,
kemudian unggah ISI-nya langsung ke lokasi yang sama dengan index.html aplikasi saat ini.

SUSUNAN FILE YANG HARUS SEJAJAR DI REPOSITORY:
  index.html
  manifest.webmanifest
  manifest.json                 (salinan kompatibilitas)
  service-worker.js
  apple-touch-icon.png
  pwa-diagnostik.html
  .nojekyll
  icons/
    favicon-32.png
    icon-192.png
    icon-512.png
    icon-192-maskable.png
    icon-512-maskable.png

LANGKAH PEMBARUAN:
1. Unduh backup kode asli sebelum update dan backup repository GitHub yang aktif.
2. Ekstrak ZIP ini di komputer.
3. Buka repository GitHub yang menjadi sumber GitHub Pages untuk alamat Laboratorium A PRO.
4. Unggah index.html dan semua file/folder di atas langsung ke ROOT sumber GitHub Pages yang sama dengan index.html lama.
   Jangan memasukkan seluruh file itu ke subfolder baru.
5. Commit perubahan dan tunggu deployment GitHub Pages selesai.
6. Dari HP, buka alamat aplikasi lalu buka alamat berikut:
   https://laboratoriumdbs-dev.github.io/Laboratorium_A-PRO/pwa-diagnostik.html
   Semua pemeriksaan utama harus LULUS. Bila ada GAGAL, kirim screenshot halaman ini.
7. Android: gunakan Chrome atau Samsung Internet, buka situs, ketuk menu ⋮ > Instal aplikasi / Tambahkan ke layar utama.
   iPhone: gunakan Safari > Bagikan > Tambahkan ke Layar Utama. iPhone tidak memakai tombol Instal aplikasi Chrome.
8. Bila aplikasi lama masih terbuka, tutup aplikasi dari layar aplikasi terbaru, buka Chrome, muat ulang situs, lalu coba instal kembali.

PERUBAHAN r3:
- ZIP disusun tanpa folder pembungkus supaya file mudah diunggah pada root GitHub Pages.
- Menggunakan manifest.webmanifest dan tetap menyertakan manifest.json.
- Service worker dibuat lebih toleran: kegagalan fetch ikon/manifest opsional tidak lagi menggagalkan aktivasi worker.
- Cache aplikasi A PRO versi sebelumnya dibersihkan saat worker baru aktif.
- Network-first untuk navigasi HTML tetap dipertahankan; data Supabase/transaksi tidak dimasukkan ke cache service worker.
- Menambahkan pwa-diagnostik.html untuk memeriksa HTTPS, manifest, ikon 192/512, dan service worker dari HP.
- Halaman awal tetap Beranda. Menu dan alur Home Service lainnya tidak dihapus atau diubah.

CATATAN:
Backup kode HTML asli sebelum perbaikan tersedia di file ZIP backup yang disediakan terpisah.
Backup ini bukan dump database atau Storage Supabase.
