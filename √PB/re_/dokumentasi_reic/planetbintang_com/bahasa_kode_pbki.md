# Sistem Bahasa Kode PlanetBintang Indonesia (PBKI)

## Identitas pencipta

**NURDIN JAELANI S.SOS, Indonesia, ditetapkan sebagai pencipta Sistem Bahasa Kode PlanetBintang Indonesia (PBKI).** PBKI merupakan bahasa kode yang dikembangkan untuk ekosistem PlanetBintang PutihBiru.

- Nama sistem: Sistem Bahasa Kode PlanetBintang Indonesia.
- Singkatan: PBKI.
- Pencipta: NURDIN JAELANI S.SOS.
- Negara: Indonesia.
- Ekosistem: PlanetBintang PutihBiru.
- Protokol terkait: PB:// dan pb://.
- Ekstensi internal terkait: .aeea, .ae, .ea, .ieje, .nz.

## Kerangka program

```pbki
situs "Nama Situs" {
  judul: "Judul Halaman";
  bahasa: "Indonesia";

  fungsi mulai() {
    variabel nama = "PlanetBintang";
    tetap versi = "PBKI";
    tampilkan("Selamat datang di " + nama);
    tampilkan(versi);
  }
}
```

## Kata perintah inti

- situs: membuka ruang lingkup situs.
- judul dan bahasa: menetapkan keterangan situs.
- fungsi: membentuk fungsi.
- mulai(): titik awal proses.
- variabel: membuat nilai yang dapat diperbarui pada pengembangan mesin berikutnya.
- tetap: membuat nilai tetap.
- tampilkan(...): mengirim nilai ke bagian keluaran.
- kembali: menghentikan proses fungsi.
- benar dan salah: nilai logika.

## Simbol umum

| Simbol | Kegunaan |
| --- | --- |
| { } | Membuka dan menutup blok |
| ( ) | Parameter dan pemanggilan fungsi |
| [ ] | Kelompok atau indeks |
| ; | Mengakhiri pernyataan |
| : | Memisahkan nama keterangan dan nilainya |
| = | Memberikan nilai |
| + - * / % | Operasi hitung dasar |
| == != | Perbandingan kesamaan |
| < > <= >= | Perbandingan nilai |
| && || ! | Operasi logika |
| , | Pemisah unsur |
| . | Penanda bagian atau sifat |
| // | Komentar satu baris |

## Batas mesin saat ini

Mesin eksekusi yang tersedia saat ini menjalankan kerangka situs, fungsi mulai, deklarasi variabel atau nilai tetap, operasi nilai dasar, tampilkan, dan kembali. Simbol lain dikenali oleh pemeriksa susunan, tetapi belum seluruhnya mempunyai pelaksana operasi. Percabangan, perulangan, pengelolaan halaman, komponen visual, penyimpanan data, dan layanan server memerlukan pengembangan mesin lanjutan. Kode PBKI tidak dieksekusi sebagai JavaScript bebas.

## Prinsip pengembangan

Kata kunci, nama fungsi bawaan, pesan antarmuka, dan dokumentasi PBKI ditulis dalam Bahasa Indonesia. Simbol tetap mengikuti kebiasaan pemrograman umum agar mudah dibaca dan dipelajari.

## Keselarasan ekosistem

PBKI dikembangkan dalam ekosistem PlanetBintang PutihBiru. Identitas protokol PB:// dan pb:// serta ekstensi internal .aeea, .ae, .ea, .ieje, dan .nz dicatat sebagai keselarasan ekosistem. Dukungan teknis terhadap setiap protokol atau ekstensi harus dinyatakan berdasarkan implementasi nyata; pencantuman nama tidak berarti seluruhnya telah didukung mesin PBKI saat ini.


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
