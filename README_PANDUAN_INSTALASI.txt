LABORATORIUM A PRO — PAKET PWA UPDATE 2026-12-14-r2

SUSUNAN FILE RUNTIME

Laboratorium_A_PRO_PWA_Update_2026-12-14/
  index.html
  manifest.json
  service-worker.js
  apple-touch-icon.png
  icons/
    favicon-32.png
    icon-192.png
    icon-512.png
    icon-192-maskable.png
    icon-512-maskable.png
  README_PANDUAN_INSTALASI.txt
  CATATAN_RILIS.json

CARA MEMASANG / MEMPERBARUI DI GITHUB PAGES

1. Sebelum mengganti file, unduh/backup repository GitHub yang sedang aktif.
2. Ekstrak ZIP. Salin ISI folder Laboratorium_A_PRO_PWA_Update_2026-12-14 ke folder/repository yang sama tempat index.html aplikasi saat ini berada.
   Jangan mengunggah hanya folder pembungkusnya; index.html, manifest.json, dan service-worker.js harus berada pada tingkat folder yang sama.
3. Pastikan URL aplikasi tetap menggunakan HTTPS dan jalur folder GitHub Pages yang sama seperti sebelumnya.
4. Setelah deployment, buka URL aplikasi di Chrome Android dan muat ulang. Untuk pemasangan pertama setelah pembaruan ini,
   tutup aplikasi A PRO sepenuhnya dari daftar aplikasi terbaru lalu buka kembali satu kali agar halaman lama tidak tertahan.
5. Di Chrome Android: menu ⋮ > Instal aplikasi / Tambahkan ke layar utama.
   Di iPhone: buka melalui Safari > Bagikan > Tambahkan ke Layar Utama.
6. Setelah terpasang, buka ikon A PRO dari layar utama. Halaman navigasi mulai dari Beranda; pembaruan berikutnya mengambil HTML terbaru
   dari server dan membersihkan cache PWA A PRO versi sebelumnya.

CATATAN PENTING

- Perbaikan hanya menyentuh pemasangan PWA, ikon, manifest, dan pembaruan cache.
- Alur pemeriksaan, pembayaran, Home Service, laporan, autentikasi, Supabase, tabel, bucket, dan penyimpanan data aplikasi tidak diubah.
- Booking Home Service tidak dipanggil otomatis sebagai halaman awal setelah aplikasi diperbarui; halaman awal sumber tetap Beranda.
  Menu dan proses Home Service lainnya tetap dipertahankan agar alur operasional tidak terputus.
- Service worker menggunakan network-first untuk halaman HTML. Cache menjadi cadangan saat offline.
  Permintaan Supabase, autentikasi, dan data transaksi tidak disimpan ke cache service worker.
- File backup kode asli sebelum perbaikan disediakan terpisah pada ZIP Backup_Laboratorium_A_PRO_Sebelum_Update_2026-12-14.zip.
  Backup tersebut adalah salinan kode HTML, bukan dump database atau Storage Supabase.
