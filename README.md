# Dokumentasi Sistem PlanetBintang PutihBiru

Pusat dokumentasi memuat dokumentasi sistem berbahasa Indonesia, indeks pencarian, ilustrasi vektor, serta 224 dokumen lintas 56 repositori yang masing-masing membahas jenis isi, jenis sistem, kegunaan, dan integrasi kode. Dokumentasi terbaru menambahkan sepuluh pembahasan fitur lintas repositori untuk planetbintang.io, planetbintang.com, publikasi GitHub Pages, lingkungan .L, PBKI, antarmuka, penyimpanan, keamanan, API, monitoring, dan peta ketergantungan.

Sumber gambar katalog diperiksa pada repositori `planetbintang/PB_INTI_CIPTAAN` cabang `io`. Seluruh 19 jalur gambar sumber yang tercatat pada `planetbintang/data_vektor.json` berhasil ditemukan. Sepuluh ilustrasi vektor dokumentasi baru disimpan pada `gambar_vektor_dokumentasi/`.

Situs ini diterbitkan dari cabang `io`. Perubahan dilakukan langsung pada berkas repositori; tidak ada GitHub Actions workflow yang dibuat.

Buka `index.html` untuk memulai.


## Dokumentasi lintas repositori

Indeks dokumentasi lintas repositori ditampilkan pada halaman utama. Setiap repositori yang termasuk cakupan memiliki empat berkas di `dokumentasi_planetbintang/`: `jenis_isi.md`, `jenis_sistem.md`, `kegunaan.md`, dan `integrasi_kode.md`. Repositori yang namanya tepat satu huruf A–Z atau satu angka 0–9 dikecualikan. Kode dalam blok dokumentasi merupakan potongan JavaScript yang dapat dijalankan di peramban; kode tersebut bukan bukti bahwa koneksi backend telah aktif.


# Panduan pengujian dan publikasi PlanetBintang PutihBiru

## Alur perubahan yang disarankan

1. Kerjakan perubahan pada cabang pengembangan atau cabang kerja.
2. Jalankan pemeriksaan lokal: python tests/validate_site.py.
3. Periksa sintaks berkas JavaScript dengan Node.js: node --check nama-berkas.js.
4. Tinjau perubahan dan pastikan berkas lama yang tidak terkait tidak ikut berubah.
5. Gabungkan perubahan ke cabang io setelah pemeriksaan lulus.
6. Periksa hasil situs pada desktop dan ponsel setelah publikasi.

## Pemeriksaan otomatis

GitHub Actions menjalankan pemeriksaan struktur HTML, referensi aset lokal, jangkar halaman, dan sintaks seluruh berkas JavaScript setiap ada push atau pull request ke io. Pemeriksaan ini adalah gerbang kualitas statis; bukan pengganti uji browser, uji keamanan, atau uji beban.

## Publikasi melalui Plesk

1. Pastikan domain dan direktori dokumen web yang benar sudah tersedia di Plesk.
2. Buka Websites & Domains → Git lalu hubungkan repositori planetbintang/planetbintang.putihbiru.
3. Pilih cabang io dan direktori publikasi yang sesuai dengan konfigurasi domain (umumnya httpdocs, tetapi verifikasi sebelum memilih).
4. Atur deployment setelah memastikan pemetaan direktori tidak menimpa berkas situs lain.
5. Lakukan deployment, lalu buka domain melalui HTTPS dan uji halaman utama, tautan, gambar, editor, serta dokumentasi.
6. Periksa log deployment dan log server jika ada berkas yang tidak termuat.

Konfigurasi Plesk, domain, sertifikat TLS, kredensial, dan status deployment tidak dapat disimpulkan dari isi repositori. Panduan ini tidak mengklaim bahwa hosting sudah terhubung.

## Batas fitur Studio Kode saat ini

Studio Kode PB saat ini adalah editor sisi peramban. Draf disimpan pada localStorage perangkat pengguna; ekspor proyek menghasilkan berkas JSON. Pratinjau berjalan di iframe bersandbox. Editor ini belum menulis langsung ke GitHub, belum menjalankan kode server-side, belum menyediakan kolaborasi multi-pengguna, dan belum menerbitkan perubahan ke Plesk. Fitur tersebut memerlukan backend terautentikasi, kontrol akses, validasi input, pencatatan audit, serta konfigurasi deployment yang aman.

## Keamanan operasional

- Jangan menaruh token GitHub, kata sandi Plesk, atau rahasia server di HTML/JavaScript yang dikirim ke browser.
- Operasi tulis repositori harus dilakukan melalui backend dengan token berhak minimum dan pemeriksaan izin per pengguna.
- Batasi jenis berkas dan ukuran unggahan, validasi jalur, dan cegah path traversal.
- Uji pemulihan cadangan dan siapkan cara rollback sebelum perubahan produksi.
