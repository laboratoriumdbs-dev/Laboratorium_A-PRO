LABORATORIUM A PRO — PAKET PWA PERBAIKAN INSTALASI HP

ISI PAKET
- index.html: aplikasi dengan perubahan PWA terbatas.
- manifest.json: identitas aplikasi dan ikon Android/desktop.
- service-worker.js: cache halaman aplikasi saja; API/Supabase tidak di-cache.
- icons/: ikon standar, ikon maskable Android, favicon.
- apple-touch-icon.png: ikon iPhone pada root hosting.
- cek-installasi-pwa.html: pemeriksaan langsung dari HP terhadap file yang disajikan hosting.
- backup/: salinan kode sebelum perubahan ini dan salinan asli sebelum PWA.

CARA UPLOAD
1. Buat backup folder hosting saat ini.
2. Ekstrak ZIP dan unggah seluruh isi paket ke folder yang sama dengan aplikasi index.html.
3. Jangan hanya mengganti index.html. Unggah juga manifest.json, service-worker.js, apple-touch-icon.png, dan folder icons.
4. Pastikan website memakai HTTPS. Manifest dan ikon harus dapat diakses dari browser tanpa login/redirect.
5. Buka alamat aplikasi di Chrome Android atau Safari iPhone.
6. Buka /cek-installasi-pwa.html pada folder aplikasi yang sama. Periksa apakah HTTPS, manifest, ikon, dan service worker lulus.
7. Android: Chrome > ⋮ > Instal aplikasi / Tambahkan ke layar utama.
   iPhone: Safari > Bagikan > Tambahkan ke Layar Utama.

CATATAN
- Bila aplikasi di hosting subfolder, unggah seluruh isi ZIP pada subfolder yang sama dengan index.html.
- Jangan buka index.html dari file manager/file://; PWA membutuhkan HTTPS (kecuali localhost untuk pengujian).
- Jangan mengunggah isi folder backup sebagai aplikasi utama.
- Service worker hanya menangani navigasi halaman; tidak meng-cache endpoint API atau data Supabase.
- Tidak ada perubahan pada fungsi login, pemeriksaan, transaksi, BMHP, laporan, maupun sinkronisasi data.
- Jika gagal, kirim URL HTTPS aplikasi beserta tangkapan layar halaman cek-installasi-pwa.html agar response hosting dapat diperiksa.
