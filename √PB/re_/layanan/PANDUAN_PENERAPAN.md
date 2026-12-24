# Penerapan Layanan Backend REIC PlanetBintang

## Ruang lingkup
Layanan ini hanya melayani planetbintang/planetbintang.putihbiru pada cabang io. Layanan menyediakan kesehatan, registrasi, masuk, profil, keluar, aktivitas, dokumentasi sesi, audit pengelola, dan antrean pemindaian repositori.

## Persyaratan
- Node.js 20 atau lebih baru.
- Server yang menjalankan proses Node.js secara terus-menerus.
- Penyimpanan persisten untuk basis data SQLite.
- HTTPS melalui proksi terbalik atau gerbang TLS.\n- Konfigurasi REIC_PROXY_TRUST hanya untuk alamat atau rentang jaringan proksi tepercaya; nilai awal loopback cocok bila proksi berada pada mesin yang sama.
- Variabel lingkungan rahasia yang dikelola penyedia server.

## Menjalankan
1. Salin .env.example ke lingkungan server, jangan ke repositori.
2. Isi REIC_KUNCI_TANDA_TANGAN dengan rahasia acak minimal 40 karakter; nilai contoh tidak boleh digunakan.
3. Isi REIC_SALT dengan nilai acak khusus penerapan minimal 32 karakter; jangan gunakan nilai contoh atau garam yang sama pada lingkungan berbeda.
4. Atur REIC_PEMILIK_EMAIL, REIC_PEMILIK_KATA_SANDI, dan REIC_PEMILIK_NAMA untuk membuat akun pemilik awal. Kata sandi hanya dibaca dari lingkungan server.
5. Jalankan npm install, npm run check, npm test, lalu npm start. Perintah npm test menjalankan pengujian integrasi HTTP dengan basis data sementara dan tidak menyentuh basis data produksi.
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
- Pendaftaran publik selalu memperoleh peran pengguna; formulir tidak dapat meminta peran pemilik.\n- Kata sandi dibatasi 12 sampai 256 karakter untuk mengendalikan beban komputasi hash.\n- Konfigurasi email dan kata sandi pemilik harus disediakan bersama dan divalidasi saat server mulai.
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



## Penguatan keamanan dan pengujian otomatis
- Proses berhenti saat kunci tanda tangan kurang dari 40 karakter atau masih memakai nilai contoh.
- Proses berhenti saat garam kata sandi kurang dari 32 karakter atau masih memakai nilai contoh.
- Pembatasan permintaan diterapkan per alamat dan rute, dengan batas 30 permintaan per menit.\n- Alamat klien ditentukan melalui pengaturan proksi tepercaya; jangan mengatur kepercayaan proksi ke semua alamat tanpa pembatasan.
- Penyimpanan penghitung pembatasan dibatasi dan entri tertua dibuang saat ambang memori tercapai.
- Respons rute yang tidak tersedia dan kesalahan permintaan menggunakan format JSON.
- Header keamanan disediakan oleh Helmet dan informasi versi Express disembunyikan.
- Proses menutup sambungan basis data saat menerima SIGINT atau SIGTERM.
- Pengujian otomatis tersedia pada pengujian/uji_integrasi_reic.test.js dan dijalankan dengan npm test.
- Pengujian memeriksa registrasi, penolakan akun ganda, batas panjang kata sandi, masuk, hak akses, perubahan profil, pencabutan sesi, akun pemilik, rute tidak dikenal, dan pembatasan permintaan.
- Jalankan pengujian hanya setelah dependensi terpasang pada Node.js 20 atau lebih baru.
