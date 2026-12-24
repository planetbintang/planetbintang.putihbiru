# Penerapan Layanan Backend REIC PlanetBintang

## Ruang lingkup
Layanan ini hanya melayani planetbintang/planetbintang.putihbiru pada cabang io. Layanan menyediakan kesehatan, registrasi, masuk, profil, keluar, aktivitas, dokumentasi sesi, audit pengelola, dan antrean pemindaian repositori.

## Persyaratan
- Node.js 20 atau lebih baru.
- Server yang menjalankan proses Node.js secara terus-menerus.
- Penyimpanan persisten untuk basis data SQLite.
- HTTPS melalui proksi terbalik atau gerbang TLS.
- Variabel lingkungan rahasia yang dikelola penyedia server.

## Menjalankan
1. Salin .env.example ke lingkungan server, jangan ke repositori.
2. Isi REIC_KUNCI_TANDA_TANGAN dengan rahasia acak minimal 40 karakter.
3. Isi REIC_SALT dengan nilai acak khusus penerapan.
4. Atur REIC_PEMILIK_EMAIL, REIC_PEMILIK_KATA_SANDI, dan REIC_PEMILIK_NAMA untuk membuat akun pemilik awal. Kata sandi hanya dibaca dari lingkungan server.
5. Jalankan npm install, npm run check, lalu npm start.
6. Arahkan /api/reic/v1 dari domain situs ke layanan ini melalui HTTPS.
7. Simpan basis data di direktori persisten yang tidak dapat diakses publik.

## Rute
- GET /api/reic/v1/kesehatan
- POST /api/reic/v1/registrasi dan /masuk
- GET /api/reic/v1/profil
- POST /api/reic/v1/keluar, /pemulihan, dan /aktivitas
- GET /api/reic/v1/audit
- GET dan POST /api/reic/v1/dokumentasi/sesi
- POST /api/reic/v1/pembangunan/pemindaian
- GET /api/reic/v1/pembangunan dan /pembangunan/:id
- POST /api/reic/v1/pembangunan/:id/hentikan

## Keamanan dan batas
- Kata sandi diproses menggunakan scrypt dari pustaka kriptografi Node.js.
- Token sesi ditandatangani HMAC SHA-256 dan berlaku delapan jam.
- Hak pemilik dan administrator diperiksa di sisi server.
- Pendaftaran publik selalu memperoleh peran pengguna; formulir tidak dapat meminta peran pemilik.
- Catatan audit dan dokumentasi disimpan pada SQLite server.
- Pemindaian hanya membaca pohon repositori sasaran dan tidak menulis ke GitHub.
- Pemulihan kata sandi masih berupa jawaban generik. Pengiriman surat dan verifikasi token belum aktif.
- Pekerja pemindaian berjalan di proses server. Untuk beberapa instans, pindahkan antrean ke layanan pekerja terkelola.
- Cadangkan basis data dan batasi akses berkasnya.

## Status
Kode backend telah disediakan sebagai sumber penerapan. GitHub Pages tidak menjalankan Node.js. Server, DNS/proksi, HTTPS, variabel lingkungan, dan basis data harus dipasang pada infrastruktur PlanetBintang. Jangan menyatakan backend aktif sebelum pemeriksaan kesehatan domain produksi berhasil.


## Integrasi akun dan organisasi
- PATCH /api/reic/v1/profil memperbarui nama, nama tampilan, biografi, dan situs pengguna.
- POST /api/reic/v1/kata_sandi memeriksa kata sandi lama sebelum memperbarui hash.
- GET /api/reic/v1/sesi dan DELETE /api/reic/v1/sesi/lain menampilkan dan mencabut sesi pengguna.
- GET /api/reic/v1/aktivitas menampilkan catatan milik pengguna.
- GET dan PATCH /api/reic/v1/preferensi menyimpan bahasa, zona waktu, dan pilihan notifikasi.
- Rute /api/reic/v1/organisasi/* dibatasi untuk pemilik dan administrator. Pengelolaan tidak dapat memberikan peran pemilik melalui panel.
- Akun pemilik awal dibentuk dari variabel lingkungan server; tidak ada kata sandi pemilik yang ditanam di kode sumber.
