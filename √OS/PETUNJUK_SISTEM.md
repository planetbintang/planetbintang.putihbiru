# √OS — Sistem Operasi PlanetBintang

√OS adalah ruang pembangunan sistem operasi dan lingkungan kerja digital PlanetBintang di dalam repositori `planetbintang/planetbintang.putihbiru`.

## Tujuan

- Menjadi tempat pengembangan inti √OS.
- Menjaga pemisahan komponen sistem dari berkas utama situs.
- Menghubungkan antarmuka, layanan, penyimpanan, keamanan, dan pengelolaan aplikasi secara bertahap.
- Mempertahankan kode dan fitur lama di luar perubahan yang secara khusus disetujui.
- Menggunakan penamaan berkas dan folder berbahasa Indonesia dengan garis bawah sebagai pemisah kata.

## Susunan pembangunan

- `arsitektur_sistem.md` — rancangan hubungan antarkomponen.
- `pengelola_utama.js` — pengatur awal sistem setelah implementasi disetujui.
- `layanan_sistem/` — layanan inti dan penghubung antarlayanan.
- `antarmuka/` — komponen tampilan dan interaksi pengguna.
- `penyimpanan/` — pengelolaan data dan akses penyimpanan.
- `keamanan/` — kebijakan akses, validasi, dan pencatatan keamanan.
- `pengujian/` — pemeriksaan fungsi dan integrasi.

## Ketentuan integrasi

1. Periksa struktur dan dependensi yang sudah ada sebelum menambahkan integrasi.
2. Jangan mengganti titik masuk situs atau konfigurasi publikasi tanpa pemeriksaan dampak.
3. Jangan membuat alur GitHub Actions baru untuk pembangunan atau publikasi.
4. Gunakan antarmuka pemrograman aplikasi dan operasi data yang tervalidasi.
5. Simpan rahasia dan kredensial di pengelola rahasia, bukan di repositori.
6. Setiap layanan harus memiliki tujuan, masukan, keluaran, dan penanganan kegagalan yang jelas.
7. Uji perubahan sebelum menghubungkannya ke tampilan utama.

## Status

Direktori √OS telah dibuat. Berkas dan layanan berikutnya ditambahkan secara bertahap berdasarkan pemeriksaan struktur repositori dan kebutuhan integrasi nyata.
