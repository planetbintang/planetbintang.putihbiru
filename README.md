# Dokumentasi Sistem PlanetBintang PutihBiru

Repositori ini memuat sistem utama PlanetBintang PutihBiru, antarmuka, dokumentasi teknis, aset visual, pemetaan repositori, dan komponen pengembangan. Situs sumber diterbitkan dari cabang `io`.

## Berkas dan pusat konfigurasi

- `index.html` — halaman utama sistem.
- `aset/` — gaya tampilan, aset, dan logika antarmuka.
- `√PB/` — ruang sistem PB yang dipertahankan sesuai struktur repositori.
- `pebe` — berkas pusat pemetaan host dengan format baris seperti berkas hosts.
- `dokumentasi/` — dokumentasi protokol, domain, DNS, penyimpanan, keamanan, dan sistem.
- `tests/` — pemeriksaan struktur halaman dan aset lokal.

PEBE menyimpan pemetaan host yang telah diverifikasi. Baris domain publik tetap berupa komentar sampai alamat IP server dikonfirmasi. Berkas ini tidak mengaktifkan DNS, tidak mengubah resolver sistem operasi, dan tidak membuktikan bahwa server atau domain telah terhubung.

## Pemeriksaan lokal

Jalankan pemeriksaan dari direktori akar repositori:

```sh
python tests/validate_site.py
```

Jika Node.js tersedia, periksa sintaks berkas JavaScript yang berubah:

```sh
node --check jalur/berkas.js
```

Lakukan pemeriksaan tautan, tampilan desktop dan ponsel, konsol peramban, serta perilaku utama sebelum publikasi.

## Publikasi

Cabang sumber yang digunakan adalah `io`. Perubahan dapat dipublikasikan melalui mekanisme hosting yang telah dikonfigurasi untuk repositori ini. Pastikan direktori publikasi benar, domain mengarah ke penyedia yang tepat, sertifikat TLS valid, dan berkas lama tidak tertimpa.

Pekerjaan ini tidak membuat atau menjalankan GitHub Actions. Status hosting, DNS, sertifikat TLS, dan penerbitan harus diperiksa pada penyedia masing-masing; keberadaan kode di repositori bukan bukti bahwa layanan tersebut aktif.

## Batas integrasi

Studio Kode PB berjalan di peramban. Draf lokal disimpan pada `localStorage`, ekspor proyek menghasilkan berkas, dan pratinjau berjalan dalam iframe bersandbox. Editor belum menulis langsung ke GitHub, belum menjalankan kode server-side, dan belum menerbitkan perubahan ke server produksi. Operasi tersebut memerlukan backend terautentikasi, pengendalian izin, validasi jalur, audit, dan pengelolaan rahasia yang aman.

## Keamanan operasional

- Jangan menyimpan token, kata sandi, kunci privat, atau rahasia server di berkas antarmuka.
- Gunakan hak akses minimum untuk setiap integrasi.
- Validasi nama berkas, jalur, ukuran unggahan, dan jenis konten.
- Cegah path traversal dan injeksi masukan.
- Pisahkan konfigurasi infrastruktur, data pengguna, dan data publik.
- Siapkan cadangan serta prosedur pemulihan sebelum perubahan produksi.

## Antarmuka dan mesin pemetaan PEBE

- Antarmuka PEBE tersedia pada `√PB/re_/pebe/index.html`.
- Mesin validasi format hosts tersedia pada `√PB/re_/pebe/pemetaan_host.js`.
- Pengguna dapat membaca berkas teks, memvalidasi alamat IPv4/IPv6 dan nama host, mendeteksi nama ganda, serta mengunduh hasil yang sah.
- Pengujian mesin tersedia pada `tests/uji_pebe.mjs` dan dapat dijalankan dengan `node --test tests/uji_pebe.mjs`.
- Pengelolaan antarmuka PEBE tetap berjalan di peramban dan tidak menerapkan perubahan ke resolver sistem operasi atau DNS otoritatif.
