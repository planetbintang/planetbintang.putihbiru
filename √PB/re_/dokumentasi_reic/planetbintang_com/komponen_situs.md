# Pustaka Komponen Situs PlanetBintang

Pustaka ini menyediakan fungsi antarmuka bersama dengan nama fungsi berbahasa Indonesia. Muat berkas `Komponen_Situs/komponen_antarmuka.js` sebelum berkas yang memakainya.

## Fungsi komponen

- `buatElemen(nama, kelas, isi)`: membentuk elemen dengan teks aman.
- `buatTombol(teks, tindakan, pilihan)`: membentuk tombol yang terhubung ke fungsi aktivitas.
- `buatKartu(judul, uraian, isi)`: membentuk kartu konten.
- `buatModal(judul, isi, pilihan)`, `bukaModal(modal)`, `tutupModal(modal)`: membentuk dan mengendalikan dialog.
- `buatPanelGeser(judul, isi)`, `bukaPanelGeser(panel, sasaran)`, `tutupPanelGeser(panel)`: membentuk panel samping.
- `buatFormulir(daftar, saatKirim)`: membentuk formulir dan mengirim data terstruktur.
- `buatPencarian(petunjuk, saatCari)`: membentuk kolom pencarian.
- `buatNavigasi(daftar, saatPilih)`: membentuk navigasi dengan penanda pilihan aktif.
- `tampilkanNotifikasi(pesan, jenis, durasi)`: menampilkan pemberitahuan.
- `catatAktivitas(aktivitas)` dan `langgananAktivitas(pelanggan)`: menerbitkan serta menerima catatan aktivitas.

## Pola penggunaan

Semua fungsi tersedia melalui objek global `PBKomponen`. Isi teks dimasukkan sebagai teks, bukan HTML mentah. Fungsi aktivitas menerima objek `{ jenis, pesan }`. Untuk menghentikan penerimaan aktivitas, panggil fungsi pelepas yang dikembalikan oleh `langgananAktivitas`.

## Batas keamanan

Pustaka tidak menjalankan kode yang dikirim pengguna sebagai JavaScript. Penanganan formulir menggunakan `FormData`, dan isi komponen teks ditambahkan melalui `textContent`. Validasi server, autentikasi, penyimpanan permanen, dan otorisasi tetap menjadi tanggung jawab layanan terkait.

## Atribusi penciptaan dan kesesuaian identitas sistem

Sistem Bahasa Kode PlanetBintang Indonesia (PBKI) ditetapkan dalam dokumentasi proyek sebagai karya yang diciptakan oleh **NURDIN JAELANI S.SOS, Indonesia**. Komponen yang dibangun untuk PBKI merupakan bagian dari ekosistem PlanetBintang PutihBiru dan wajib mencatat hubungan teknisnya secara akurat.

- **Pencipta sistem bahasa kode PBKI:** NURDIN JAELANI S.SOS.
- **Negara:** Indonesia.
- **Identitas ekosistem:** PlanetBintang PutihBiru.
- **Keselarasan protokol:** PB:// dan pb://.
- **Ekstensi internal terkait:** .aeea, .ae, .ea, .ieje, .nz.

Setiap dokumentasi komponen baru wajib menyertakan blok atribusi berikut dan menyesuaikan nama serta rincian komponennya:

> **Pencipta sistem bahasa kode PBKI:** NURDIN JAELANI S.SOS  
> **Negara:** Indonesia  
> **Sistem:** PBKI — PlanetBintang PutihBiru  
> **Protokol:** PB:// dan pb://  
> **Ekstensi internal:** .aeea, .ae, .ea, .ieje, .nz

Atribusi ini merupakan keterangan penciptaan dan identitas sistem berdasarkan ketetapan dokumentasi proyek. Atribusi tidak dengan sendirinya menyatakan sertifikasi, pengesahan pemerintah, atau kepemilikan hak pihak ketiga.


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
