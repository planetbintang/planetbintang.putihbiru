# Sistem mandiri re_ PlanetBintang

Direktori ini memuat antarmuka, pembaca berkas NZ, layanan HTTP, autentikasi, penyimpanan data, dan pengukuran resolusi.

## Struktur
- `index.html`: pintu masuk dan bingkai antarmuka.
- `halaman/index.html`: jalur masuk antarmuka.
- `halaman/.halaman/`: antarmuka utama, gaya, pembaca NZ, pengelolaan akun, dan pengelolaan data.
- `layanan/peladen.mjs`: peladen HTTP, API, autentikasi, pembacaan berkas, dan operasi data.
- `layanan/paket.json`: perintah dan kebutuhan runtime Node.js.
- `penyimpanan/`: berkas akun dan data yang berubah saat layanan berjalan.
- `mesin_data/`: spesifikasi format NZ dan mesin penyimpanan.

## Menjalankan sistem lengkap
Persyaratan: Node.js 20 atau lebih baru.

Jalankan dari direktori `re_/layanan`:

```sh
npm run periksa
npm run mulai
```

Buka `http://127.0.0.1:8787`. Peladen menyajikan antarmuka dan API pada asal yang sama. Untuk akses jaringan, atur `HOST=0.0.0.0` dan lindungi layanan melalui HTTPS serta proksi terbalik.

## Integrasi API
- `GET /api/status`: status layanan.
- `GET /api/berkas?cari=...`: pencarian indeks berkas NZ.
- `GET /api/berkas/{jalur}`: pembacaan berkas NZ.
- `POST /api/akun/daftar`, `POST /api/akun/masuk`, `POST /api/akun/keluar`: pengelolaan sesi.
- `GET/POST /api/data/{kelompok}`: baca dan tambah data.
- `PUT/DELETE /api/data/{kelompok}/{id}`: ubah dan hapus data.

Antarmuka menggunakan API jika layanan aktif dan tetap dapat membaca berkas statis ketika API tidak tersedia. Pengelolaan data dan akun memerlukan layanan aktif.

## Penyimpanan dan keamanan
Kata sandi disimpan sebagai hash scrypt dengan garam acak. Token sesi disimpan sementara di memori peladen dan berlaku delapan jam. Rekaman disimpan pada berkas JSON dengan penggantian atomik. Permintaan dibatasi secara bawaan hingga 180 permintaan umum dan 10 permintaan rute akun per alamat IP setiap menit; batas ini bersifat per proses dan perlu dilengkapi pembatasan pada proksi produksi. Berkas penyimpanan tidak boleh dipublikasikan atau disajikan sebagai aset situs.

Secara bawaan layanan hanya mendengarkan `127.0.0.1`. Permintaan dari asal yang sama diizinkan; asal lain ditolak kecuali dicantumkan pada `ASAL_DIIZINKAN`. Di belakang proksi HTTPS, teruskan tajuk `X-Forwarded-Proto` yang benar.

Penyimpanan JSON ini sesuai untuk satu proses dan beban terbatas. Untuk operasi produksi multi-pengguna, siapkan basis data transaksional, cadangan, pembatasan laju, pemantauan, pengelolaan rahasia, dan kebijakan pemulihan. GitHub Pages tidak menjalankan Node.js; API harus ditempatkan pada peladen Node.js terpisah atau melalui proksi yang mengarah ke layanan ini.
