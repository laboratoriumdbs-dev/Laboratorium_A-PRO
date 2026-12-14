LABORATORIUM A PRO — PERBAIKAN INSTALASI HP

PENTING: PWA bukan dipasang dengan membuka index.html dari folder Download/WhatsApp.
Aplikasi harus dibuka melalui alamat website HTTPS.

ISI PAKET
- index.html: aplikasi terbaru.
- manifest.json: metadata instalasi (menggunakan .json agar lebih kompatibel dengan berbagai hosting).
- service-worker.js: pendaftaran PWA dan cache dokumen aplikasi saja.
- icons/: ikon aplikasi Android/iOS/desktop.
- cek-installasi-pwa.html: halaman diagnosis; buka pada HP setelah semua file diunggah.
- backup/index-before-pwa.html: kode asli sebelum pembaruan PWA.

CARA UPLOAD (JANGAN HANYA UPLOAD index.html)
1. Ekstrak ZIP ini.
2. Unggah SEMUA file berikut ke folder hosting yang sama:
   index.html
   manifest.json
   service-worker.js
   folder icons/ beserta seluruh PNG di dalamnya
   cek-installasi-pwa.html (opsional, untuk pemeriksaan)
3. Pastikan alamat aplikasi dibuka dengan HTTPS (awalan https://), bukan file:// dan bukan http://.
4. Bila aplikasi sebelumnya sudah dibuka/diinstal, tutup tab aplikasi, buka ulang alamat HTTPS, tunggu sampai halaman selesai dimuat, lalu refresh.
5. Pada HP, buka alamat yang sama melalui browser utama:
   - Android: Google Chrome > menu ⋮ > Instal aplikasi / Tambahkan ke layar utama.
   - iPhone: Safari > Bagikan > Tambahkan ke Layar Utama > Tambah.
6. Untuk mengetahui bagian yang belum terbaca server, buka alamat yang sama ditambah /cek-installasi-pwa.html (sesuaikan folder aplikasi), lalu kirim tangkapan layarnya bila ada tanda silang.

CONTOH STRUKTUR FOLDER HOSTING
/folder-aplikasi/
  index.html
  manifest.json
  service-worker.js
  cek-installasi-pwa.html
  /icons/
    icon-192.png
    icon-512.png
    apple-touch-icon.png

JIKA MENU INSTAL TIDAK MUNCUL
- Pastikan semua file sudah diunggah, bukan hanya index.html.
- Pastikan HTTPS aktif dan ikon dapat dibuka di browser.
- Android: gunakan Chrome, bukan browser dalam aplikasi WhatsApp/Instagram.
- iPhone: gunakan Safari; iOS memakai menu Bagikan, bukan menu Chrome.
- Bila alamat aplikasi berada di subfolder, unggah semua file ke subfolder tersebut, jangan ke folder lain.

DATA DAN BACKUP
- Kode asli tersimpan pada backup/index-before-pwa.html.
- Service worker hanya menangani navigasi halaman. Permintaan API/Supabase tidak ditambahkan ke cache.
- Pembaruan ini tidak mengubah fungsi login, pelayanan, stok, hasil, maupun sinkronisasi Supabase.
