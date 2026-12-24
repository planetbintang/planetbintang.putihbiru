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


## Profil dan pengelolaan organisasi

Antarmuka tambahan disediakan melalui `halaman/akun_pengguna.html` untuk profil, perubahan kata sandi, sesi, aktivitas, dan preferensi; serta `halaman/pengelolaan_akun_organisasi.html` untuk ringkasan pengguna, daftar akun, aktivitas sistem, dan peran organisasi. Skrip `integrasi_akun_reic.js` memeriksa sesi dan mencatat navigasi pada halaman sistem yang memuat mesin platform.

Kontrak API tambahan yang wajib disediakan server: `GET/PATCH /profil`, `POST /kata_sandi`, `GET/PATCH /preferensi`, `GET /sesi`, `DELETE /sesi/{id}`, `DELETE /sesi/lain`, `GET /aktivitas`, `GET /organisasi/pengelolaan`, `GET /organisasi/pengguna`, `GET /organisasi/aktivitas`, dan `GET /organisasi/peran`.

Server wajib memeriksa peran dan kepemilikan setiap permintaan. Menyembunyikan tautan atau tombol bukan pengamanan. Pengurus organisasi hanya dapat membaca atau mengelola data sesuai izin backend, dengan audit setiap tindakan. Semua endpoint wajib memakai HTTPS, validasi masukan, pembatasan laju, perlindungan sesi, dan kebijakan retensi data.

Berkas antarmuka dan kontrak integrasi ini tidak membuat server API aktif dengan sendirinya. Sampai backend dipasang dan diarahkan ke `/api/reic/v1`, registrasi, masuk, perubahan profil, daftar sesi, dan audit lintas pengguna belum menjadi layanan produksi. Jangan menyimpan data pribadi di repositori.

- `PATCH /organisasi/pengguna/{id}` untuk mengubah status akun atau peran; hanya pemilik/administrator yang berwenang dan setiap perubahan wajib dicatat ke audit.


## Status integrasi backend REIC
- Sumber layanan backend berada pada direktori layanan, berkas server.js.
- Token sesi memiliki masa berlaku delapan jam dan dicatat pada tabel sesi server.
- Permintaan keluar mencabut sesi pada server; klien juga menghapus token dari sessionStorage.
- Registrasi membutuhkan kata sandi minimal 12 karakter sesuai validasi server.
- Akun pemilik awal dibuat melalui variabel lingkungan server, bukan melalui formulir publik.
- Backend belum aktif produksi sampai layanan Node.js dipasang, HTTPS diarahkan, dan pemeriksaan kesehatan berhasil.
- Pemulihan kata sandi belum mengirim surat atau menerbitkan token pemulihan; endpoint saat ini hanya memberi jawaban generik.

- Profil, kata sandi, sesi aktif, preferensi, daftar aktivitas, dan administrasi organisasi memiliki rute backend yang terpisah dan diperiksa berdasarkan identitas serta peran sesi.
