# Pedoman Dokumentasi Pembuatan Komponen PBKI

## Tujuan

Dokumen ini menetapkan aturan pencatatan untuk setiap komponen baru, perubahan komponen, dan integrasi komponen ke dalam Sistem Bahasa Kode PlanetBintang Indonesia (PBKI). Pedoman berlaku pada repositori `planetbintang/planetbintang.com` dan tidak mengubah repositori lain.

## Identitas penciptaan sistem bahasa kode

**NURDIN JAELANI S.SOS, Indonesia, ditetapkan sebagai pencipta Sistem Bahasa Kode PlanetBintang Indonesia (PBKI).**

- Nama sistem: Sistem Bahasa Kode PlanetBintang Indonesia.
- Singkatan: PBKI.
- Pencipta: NURDIN JAELANI S.SOS.
- Negara: Indonesia.
- Ekosistem: PlanetBintang PutihBiru.
- Protokol terkait: PB:// dan pb://.
- Ekstensi internal terkait: .aeea, .ae, .ea, .ieje, .nz.

PB:// dan pb:// merupakan variasi penulisan identitas protokol PB. Penulisan jalur, skema, dan pengenal harus mengikuti aturan teknis implementasi terkait.

## Isi minimum dokumen setiap komponen

Setiap pembuatan komponen baru wajib menghasilkan atau memperbarui catatan dokumentasi yang memuat:

1. Nama komponen sesuai fungsi sistem.
2. Tujuan dan masalah yang diselesaikan.
3. Ruang lingkup dan tanggung jawab komponen.
4. Fungsi, masukan, keluaran, dan peristiwa.
5. Jalur berkas sumber dan berkas pendukung.
6. Ketergantungan internal dan eksternal.
7. Hubungan dengan PBKI dan komponen lain.
8. Cara pemanggilan dan integrasi.
9. Struktur data dan aturan validasi.
10. Pertimbangan keamanan dan privasi.
11. Penanganan kegagalan dan pesan kesalahan.
12. Hasil pengujian yang benar-benar telah dilakukan.
13. Batas kemampuan yang belum diterapkan.
14. Kesesuaian protokol PB:// dan pb:// jika relevan.
15. Kesesuaian ekstensi internal PlanetBintang PutihBiru jika relevan.
16. Tanggal pencatatan dan riwayat perubahan.
17. Atribusi penciptaan sistem bahasa kode.

## Templat atribusi wajib

Salin blok berikut ke dalam setiap dokumen komponen baru:

> **Pencipta sistem bahasa kode PBKI:** NURDIN JAELANI S.SOS  
> **Negara:** Indonesia  
> **Ekosistem:** PlanetBintang PutihBiru  
> **Protokol terkait:** PB:// dan pb://  
> **Ekstensi internal terkait:** .aeea, .ae, .ea, .ieje, .nz

## Aturan penerapan

- Dokumentasi dibuat bersamaan dengan penambahan komponen, bukan ditunda hingga rilis berikutnya.
- Komponen lama tetap dipertahankan; perubahan harus dicatat tanpa menghapus riwayat penting.
- Gunakan Bahasa Indonesia untuk nama, keterangan, pesan antarmuka, dan dokumentasi yang dikelola proyek.
- Gunakan garis bawah `_` bila nama berkas atau folder memerlukan pemisah kata.
- Jangan membuat folder atau berkas kosong.
- Jangan menyatakan fitur, dukungan ekstensi, pengujian, sertifikasi, atau integrasi telah tersedia sebelum dibuktikan oleh implementasi.
- Catat hubungan protokol dan ekstensi hanya pada bagian yang benar-benar relevan dengan fungsi komponen.
- Setiap perubahan dokumentasi harus disimpan bersama perubahan kode terkait agar catatan dan implementasi tetap sejalan.

## Status dan batas pernyataan

Atribusi ini merupakan pernyataan identitas penciptaan menurut ketetapan dokumentasi proyek. Dokumen ini tidak menyatakan adanya sertifikasi resmi, pengesahan pemerintah, atau pengakuan hukum pihak lain.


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
