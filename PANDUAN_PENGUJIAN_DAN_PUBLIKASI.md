# Panduan Pengujian dan Publikasi PlanetBintang PutihBiru

## Alur perubahan

1. Pastikan repositori yang dikerjakan adalah `planetbintang/planetbintang.putihbiru`.
2. Gunakan cabang `io` sebagai cabang sumber yang ditetapkan.
3. Periksa perubahan yang sudah ada sebelum mengubah berkas.
4. Jalankan pemeriksaan lokal dan uji sintaks untuk berkas yang berubah.
5. Tinjau perubahan agar fitur lama yang tidak terkait tetap dipertahankan.
6. Publikasikan melalui mekanisme hosting yang memang telah dikonfigurasi.
7. Periksa halaman utama, navigasi, gambar, dokumentasi, dan tautan setelah publikasi.

## Pemeriksaan manual

Dari direktori akar repositori, jalankan:

```sh
python tests/validate_site.py
```

Untuk setiap berkas JavaScript yang berubah, jalankan:

```sh
node --check jalur/berkas.js
```

Pemeriksaan tersebut hanya mencakup validasi statis yang disebutkan oleh alatnya. Pemeriksaan ini bukan pengganti uji peramban, uji keamanan, uji integrasi backend, atau uji beban.

## Publikasi tanpa pembuatan workflow

Pilih mekanisme publikasi yang telah tersedia pada penyedia hosting. Pastikan cabang sumber `io`, direktori publikasi, domain, DNS, dan sertifikat TLS sesuai. Jangan menimpa direktori situs lain. Panduan ini tidak meminta pembuatan atau pelaksanaan GitHub Actions.

Status publikasi harus diverifikasi pada panel penyedia dan dengan membuka alamat situs melalui HTTPS. Isi repositori saja tidak dapat membuktikan bahwa hosting, DNS, atau sertifikat sudah aktif.

## Pusat pemetaan PEBE

Berkas akar `pebe` menggunakan format baris seperti hosts: alamat IP diikuti nama host dan alias opsional. Hanya pemetaan dengan alamat yang sudah diverifikasi yang boleh diaktifkan. Baris domain publik yang masih berupa komentar tidak boleh dianggap sebagai pemetaan aktif.

PEBE adalah sumber konfigurasi di repositori. Agar pemetaan berlaku pada server atau perangkat, diperlukan proses penerapan yang sesuai dengan sistem operasi dan hak administrator. Berkas ini tidak mengubah DNS otoritatif dan tidak otomatis memasang pemetaan pada mesin pengguna.

## Batas Studio Kode

Studio Kode PB saat ini merupakan editor sisi peramban. Draf disimpan pada `localStorage`, ekspor proyek menghasilkan berkas, dan pratinjau berjalan di iframe bersandbox. Editor belum menulis langsung ke GitHub, belum menjalankan kode server-side, dan belum menerbitkan perubahan ke server produksi.

Integrasi tulis membutuhkan backend terautentikasi, kontrol akses per pengguna, validasi jalur dan isi berkas, perlindungan CSRF, pencatatan audit, pembatasan laju, serta penyimpanan rahasia di sisi server.

## Keamanan dan pemulihan

- Jangan menaruh token GitHub, kata sandi hosting, atau rahasia server dalam HTML dan JavaScript publik.
- Gunakan hak akses minimum.
- Validasi masukan dan cegah path traversal.
- Pisahkan data konfigurasi, data pengguna, dan data publik.
- Siapkan cadangan sebelum perubahan produksi.
- Uji prosedur pemulihan dan rollback.

## Pengujian pemetaan PEBE

Jalankan pengujian unit dengan Node.js 20 atau lebih baru:

```sh
node --test tests/uji_pebe.mjs
```

Pengujian mencakup validasi IPv4/IPv6, nama host, pembacaan komentar dan alias, deteksi alamat tidak sah, deteksi nama host ganda, serta penulisan ulang data yang sah. Pengujian unit ini tidak menerapkan perubahan ke berkas hosts sistem operasi dan tidak menguji DNS otoritatif.
