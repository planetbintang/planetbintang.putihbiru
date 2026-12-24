# Integrasi Autentikasi REIC

## Status implementasi antarmuka
- Tombol Masuk dan Registrasi dipasang pada bilah utama.
- Formulir registrasi meminta nama, email, dan kata sandi.
- Formulir masuk menggunakan email dan kata sandi.
- Tersedia alur permintaan pemulihan kata sandi.
- Sesi akses disimpan sementara di sessionStorage, bukan di berkas publik.
- Profil aktif dimuat ulang melalui layanan backend.
- Aktivitas penting dikirim ke endpoint pencatatan aktivitas.
- Keluar mengakhiri sesi pada layanan backend.

## Kontrak layanan backend
Antarmuka memanggil API relatif pada `/api/reic/v1`.
- `POST /registrasi` menerima `nama`, `email`, `kata_sandi`.
- `POST /masuk` menerima `email`, `kata_sandi`.
- `POST /pemulihan` menerima `email`.
- `GET /profil` memerlukan token sesi.
- `POST /keluar` memerlukan token sesi.
- `POST /aktivitas` memerlukan token sesi dan menerima jenis aktivitas, waktu, serta halaman.

## Persyaratan produksi
GitHub Pages hanya menyajikan berkas statis. Ia tidak menjalankan endpoint backend tersebut. Untuk autentikasi produksi, arahkan `/api/reic/v1` ke layanan backend HTTPS milik PlanetBintang dan gunakan basis data server. Implementasikan hash kata sandi Argon2id atau bcrypt, verifikasi email, pembatasan percobaan masuk, token sesi berumur pendek, rotasi token, perlindungan CSRF bila memakai kuki, validasi masukan, dan kebijakan retensi log.

Jangan menyimpan kata sandi, token, alamat email pengguna, atau riwayat aktivitas privat ke repositori Git, berkas publik, atau localStorage. Jangan menganggap mode antarmuka sebagai autentikasi yang telah aktif apabila backend belum merespons.
