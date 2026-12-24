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
