LABORATORIUM A PRO — PAKET PWA

ISI PAKET
- index.html: aplikasi yang telah diperbarui.
- manifest.webmanifest: identitas instalasi aplikasi.
- service-worker.js: pendaftaran PWA dan cache dokumen aplikasi dengan pola network-first.
- icons/: ikon bulat Laboratorium A PRO untuk Android, desktop, dan iOS.
- backup/index-before-pwa.html: salinan asli sebelum perubahan.

CARA MEMASANG / MENGUNGGAH
1. Ekstrak seluruh isi ZIP.
2. Unggah index.html, manifest.webmanifest, service-worker.js, dan folder icons/ ke folder hosting yang sama. Jangan unggah file backup sebagai halaman aplikasi.
3. Gunakan hosting HTTPS (misalnya domain/server aplikasi yang sudah dipakai). PWA tidak dapat dipasang normal dari file:// atau hosting HTTP biasa.
4. Desktop Chrome/Edge: buka aplikasi melalui HTTPS, lalu pilih ikon Install di kolom alamat atau menu browser > Install page/app.
5. Android Chrome: buka alamat HTTPS aplikasi > menu browser > Install app / Tambahkan ke layar utama.
6. iPhone/iPad: buka alamat HTTPS melalui Safari > Share/Bagikan > Add to Home Screen/Tambahkan ke Layar Utama.

CATATAN KEAMANAN DAN DATA
- Service worker menggunakan network-first untuk dokumen aplikasi: saat online, versi HTML terbaru diambil dari server.
- Hanya dokumen navigasi aplikasi yang disimpan sebagai cadangan offline. Permintaan Supabase, API, CDN, login, dan sinkronisasi data tidak di-cache atau diubah.
- Karena itu, instalasi PWA tidak berarti seluruh fungsi dan data Supabase dapat digunakan tanpa internet.
- Simpan folder backup/index-before-pwa.html sebagai cadangan. Jangan timpa file backup dengan versi baru.
