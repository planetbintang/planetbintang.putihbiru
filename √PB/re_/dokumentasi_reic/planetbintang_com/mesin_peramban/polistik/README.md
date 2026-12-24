# POLISTIK — Mesin Peramban PlanetBintang

POLISTIK adalah proyek pembangunan mesin peramban independen PlanetBintang. Chromium dan Gecko tidak dijadikan mesin inti. Kode saat ini merupakan fondasi mesin dengan cakupan terbatas, bukan peramban pengganti yang siap digunakan untuk seluruh situs web.

## Struktur mesin

- `src/alamat.rs`: penguraian alamat HTTP, HTTPS, dan PB.
- `src/kebijakan.rs` dan `src/sesi.rs`: kebijakan navigasi serta riwayat.
- `src/html.rs` dan `src/dom.rs`: tokenisasi HTML dasar dan pohon dokumen.
- `src/css.rs`: penguraian aturan gaya sederhana.
- `src/mesin.rs` dan `src/tata_letak.rs`: jalur pemrosesan dokumen dan alur blok.
- `src/gambar.rs` dan `src/render.rs`: daftar perintah gambar dasar.
- `src/jaringan.rs`, `src/dns.rs`, dan `src/tls.rs`: bentuk permintaan serta kontrak transport.
- `src/keamanan.rs`, `src/pengaturan_izin.rs`, dan `src/proses.rs`: kebijakan konten, izin, dan konteks situs.
- `src/cache.rs`, `src/memori.rs`, dan `src/penyimpanan.rs`: batas cache, anggaran memori, dan penyimpanan sementara.
- `src/jadwal.rs`: antrean pekerjaan.
- `src/media.rs` dan `src/aksesibilitas.rs`: pengenalan media dan pemetaan aksesibilitas awal.
- `src/ekstensi.rs`: pendaftaran jalur internal PB.
- `src/penggerak.rs`: kontrak layar, masukan, dan waktu.
- `src/eksekusi.rs`, `src/skrip.rs`, dan `src/webassembly.rs`: kontrak mesin eksekusi.
- `src/antarmuka_wasm.rs`: antarmuka pemeriksaan alamat untuk sasaran WebAssembly.
- `antarmuka/`: tampilan status POLISTIK pada ruang peramban internal.

## Pelaksana asli bahasa PBKI

`src/pbki.rs` menyediakan pelaksana bahasa PBKI berbasis Rust yang dapat dijalankan pada sasaran asli tanpa memakai mesin JavaScript. Cakupan awalnya meliputi kerangka situs, penetapan nilai, teks, nilai angka, nilai nalar, dan keluaran. Perintah yang belum didukung ditolak secara jelas. Pelaksana ini merupakan pustaka sumber; penerapan pada peladen atau pembuatan berkas WebAssembly tetap memerlukan proses kompilasi pada lingkungan pembangunan.

## Integrasi PlanetBintang

Alamat internal `pb://polistik` didaftarkan melalui antarmuka peramban PlanetBintang. Berkas antarmuka status dimuat dari halaman utama repositori. Tampilan ini melaporkan kemampuan fondasi dan keterbatasan mesin.

## Status kemampuan

Sudah tersedia sebagai kode dasar: penguraian alamat, kebijakan navigasi, sesi, tokenisasi HTML, pohon dokumen, penguraian CSS sederhana, tata letak blok, daftar gambar abstrak, pengelolaan cache dan memori dasar, serta kontrak subsistem.

Belum tersedia sebagai implementasi produksi: parser HTML dan CSS lengkap, kaskade CSS, tata letak modern, penggambar perangkat keras, mesin JavaScript, WebAssembly runtime, transport HTTP/TLS/DNS, isolasi proses sistem operasi, codec media, penyimpanan persisten per asal, dan kompatibilitas web menyeluruh.

Berkas hasil kompilasi `polistik.wasm` belum tersedia. Antarmuka C/WebAssembly merupakan sumber kode, bukan bukti bahwa artefak sudah dibangun atau dijalankan.

## Pemeriksaan

Pada lingkungan yang memasang Rust, jalankan dari direktori ini:

```sh
cargo fmt --check
cargo test
cargo clippy --all-targets --all-features -- -D warnings
```

Pemeriksaan kompilasi belum dijalankan dalam sesi ini karena lingkungan kerja tidak menyediakan `rustc` dan `cargo`. Jangan menyatakan hasil uji lulus sebelum dijalankan pada lingkungan Rust.

## Prinsip keamanan

- HTTP ditolak secara bawaan oleh kebijakan navigasi.
- Skrip halaman tidak dijalankan oleh fondasi ini.
- Kontrak TLS dan DNS bukan pelaksana jaringan aktif.
- Pengelola konteks bukan kotak pasir sistem operasi.
- Jangan mengaktifkan koneksi produksi atau eksekusi skrip sebelum implementasi dan audit keamanan selesai.

## Pembangunan WebAssembly

Setelah memasang sasaran `wasm32-unknown-unknown` pada lingkungan Rust, jalankan:

```sh
cargo build --release --target wasm32-unknown-unknown
```

Hasil perlu ditempatkan sebagai `Mesin_Peramban/POLISTIK/polistik.wasm` sebelum antarmuka dapat memuat artefak tersebut.


## Ketetapan Arsitektur Inti PlanetBintang — PBInti

Mulai ketetapan ini, **Ekstensi Internal PlanetBintang menjadi sistem inti utama seluruh ekosistem** dengan nama kendali **PBInti**. Ketetapan ini berlaku lintas repositori dalam organisasi `planetbintang`, termasuk dokumentasi sistem, aplikasi, situs, mesin peramban, layanan, antarmuka, penyimpanan data, dan perangkat pengembangan.

### Kedudukan arsitektur

1. PBInti dibangun dan dijalankan melalui Ekstensi Internal PlanetBintang.
2. PBInti menggantikan REIC sebagai sistem inti, pengendali utama, dan sumber kewenangan arsitektur.
3. REIC, REICSS, REICJS, REICDB, dan REICG bukan lagi sistem inti. Nama serta berkas lama hanya dicatat sebagai riwayat, identitas teknis lama, atau lapisan kompatibilitas selama proses peralihan.
4. ROOT BUS bukan sistem inti, bukan induk sistem, dan bukan pengendali utama. Jalur penghubung yang masih dibutuhkan hanya boleh berfungsi sebagai sarana komunikasi di bawah kendali PBInti.
5. Tidak ada subsistem, aplikasi, atau repositori yang boleh menetapkan REIC atau ROOT BUS sebagai otoritas inti yang berdiri sendiri.
6. Ekstensi Internal mencakup keluarga berkas `.aeea`, `.ae`, `.ea`, `.ieje`, dan `.nz`. Setiap jenis berkas wajib memiliki aturan pembacaan, pemeriksaan, pemanggilan, kegagalan, dan batas kewenangan yang terdokumentasi.
7. Seluruh komponen dipanggil melalui antarmuka dan daftar komponen PBInti; komponen tidak boleh membuat jalur kendali inti tandingan.
8. Integrasi antarrepositori menggunakan kontrak antarmuka, pengenal komponen, versi, serta aturan izin yang ditetapkan PBInti.
9. Perubahan harus mempertahankan kode dan kemampuan lama yang masih diperlukan. Penggantian nama, pemindahan, atau penghapusan berkas lama dilakukan hanya setelah ketergantungan diperiksa dan jalur pengganti diuji.
10. Dokumentasi historis tetap menyebut REIC atau ROOT BUS bila diperlukan untuk menjelaskan riwayat, tetapi wajib menegaskan bahwa keduanya bukan sistem inti yang berlaku.

### Kewajiban dokumentasi

Setiap dokumentasi yang membahas arsitektur, sistem inti, integrasi, mesin, runtime, antarmuka, penyimpanan, keamanan, atau pemanggilan komponen wajib memuat ketetapan ini atau merujuk ke dokumen induk PBInti. Setiap perubahan arsitektur wajib memperbarui tanggal, versi, repositori, jalur berkas, status penerapan, hasil pengujian, serta daftar kompatibilitas.

**Status:** ketetapan arsitektur dan dokumentasi. Status migrasi kode, koneksi aktif, dan pengujian harus dinyatakan terpisah berdasarkan bukti pada setiap repositori; pencantuman ketetapan ini tidak dengan sendirinya menyatakan seluruh kode telah bermigrasi.

**Identitas sistem:** PLANETBINTANG PUTIH BIRU · Sistem Inti PBInti · Ekstensi Internal `.aeea`, `.ae`, `.ea`, `.ieje`, `.nz`.
