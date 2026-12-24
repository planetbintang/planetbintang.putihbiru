# Layanan mandiri re_ PlanetBintang

## Kebutuhan
- Node.js versi 20 atau lebih baru.
- Akses tulis pada direktori `re_/penyimpanan`.
- HTTPS pada lingkungan produksi.

## Menjalankan
Jalankan dari direktori `re_/layanan`:

```sh
npm run mulai
```

Layanan memakai alamat lokal `http://127.0.0.1:8787`. Untuk mengubah alamat, atur `HOST` dan `PORT`. Untuk akses lintas asal, isi `ASAL_DIIZINKAN` dengan daftar asal lengkap yang dipercaya, dipisahkan koma.

## Antarmuka API
- `GET /api/status`: pemeriksaan kesehatan layanan.
- `GET /api/berkas?cari=...`: pencarian katalog .nz.
- `GET /api/berkas/{jalur}`: baca isi .nz secara aman.
- `POST /api/akun/daftar` dan `POST /api/akun/masuk`: pembuatan akun dan sesi.
- `POST /api/akun/keluar`: tutup sesi.
- `GET /api/data/{kelompok}`: baca rekaman milik akun.
- `POST /api/data/{kelompok}`: tambah satu atau beberapa rekaman.
- `PUT /api/data/{kelompok}/{id}`: ubah rekaman.
- `DELETE /api/data/{kelompok}/{id}`: hapus rekaman.

Kata sandi diproses memakai scrypt dengan garam acak. Token sesi berlaku delapan jam dan disimpan dalam memori layanan. Pembatasan laju bawaan: 180 permintaan umum dan 10 permintaan rute akun per alamat IP setiap menit. Karena penghitung berada di memori proses, gunakan pembatasan tambahan pada proksi terbalik untuk penerapan multi-proses. Data akun dan rekaman disimpan sebagai JSON lokal dengan penulisan sementara lalu penggantian atomik. Untuk pemakaian banyak proses atau beban tinggi, pindahkan penyimpanan ke basis data transaksional.

## Batas operasional
GitHub Pages hanya menyajikan berkas statis dan tidak menjalankan Node.js. Layanan ini harus dijalankan pada peladen Node.js tersendiri. Jangan menerbitkan berkas penyimpanan, rahasia, atau token ke repositori publik. Gunakan HTTPS, cadangan berkala, pembatasan laju, dan pengelolaan rahasia pada peladen produksi.
