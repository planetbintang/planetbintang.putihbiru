# Panduan pengujian dan publikasi PlanetBintang PutihBiru

## Alur perubahan yang disarankan

1. Kerjakan perubahan pada cabang pengembangan atau cabang kerja.
2. Jalankan pemeriksaan lokal: `python tests/validate_site.py`.
3. Periksa sintaks berkas JavaScript dengan Node.js: `node --check nama-berkas.js`.
4. Tinjau perubahan dan pastikan berkas lama yang tidak terkait tidak ikut berubah.
5. Gabungkan perubahan ke cabang `io` setelah pemeriksaan lulus.
6. Periksa hasil situs pada desktop dan ponsel setelah publikasi.

## Pemeriksaan otomatis

GitHub Actions menjalankan pemeriksaan struktur HTML, referensi aset lokal, jangkar halaman, dan sintaks seluruh berkas JavaScript setiap ada push atau pull request ke `io`. Pemeriksaan ini adalah gerbang kualitas statis; bukan pengganti uji browser, uji keamanan, atau uji beban.

## Publikasi website

1. Tentukan layanan hosting atau server tujuan dan pastikan layanan tersebut mendukung berkas statis HTML, CSS, JavaScript, serta aset proyek.
2. Pilih metode publikasi yang didukung oleh penyedia: integrasi Git, pipeline CI/CD, atau unggah berkas melalui panel pengelolaan hosting.
3. Hubungkan repositori `planetbintang/planetbintang.putihbiru` dan pilih cabang `io` jika penyedia mendukung deployment berbasis Git.
4. Pastikan direktori publikasi mengarah ke folder yang benar dan tidak menimpa situs atau berkas lain.
5. Jalankan publikasi setelah pemeriksaan berhasil, kemudian uji halaman utama, navigasi, gambar, editor, dokumentasi, serta tautan.
6. Periksa log proses publikasi dan log server jika ada berkas yang tidak termuat.

Konfigurasi domain, sertifikat TLS, kredensial, layanan hosting, dan status deployment tidak dapat disimpulkan dari isi repositori. Panduan ini tidak mengklaim bahwa server atau domain sudah terhubung.

## Batas fitur Studio Kode saat ini

Studio Kode PB saat ini adalah editor sisi peramban. Draf disimpan pada `localStorage` perangkat pengguna; ekspor proyek menghasilkan berkas JSON. Pratinjau berjalan di iframe bersandbox. Editor ini belum menulis langsung ke GitHub, belum menjalankan kode server-side, belum menyediakan kolaborasi multi-pengguna, dan belum menerbitkan perubahan ke server produksi. Fitur tersebut memerlukan backend terautentikasi, kontrol akses, validasi input, pencatatan audit, serta konfigurasi deployment yang aman.

## Keamanan operasional

- Jangan menaruh token GitHub atau rahasia server di HTML/JavaScript yang dikirim ke browser.
- Operasi tulis repositori harus dilakukan melalui backend dengan token berhak minimum dan pemeriksaan izin per pengguna.
- Batasi jenis berkas dan ukuran unggahan, validasi jalur, dan cegah path traversal.
- Uji pemulihan cadangan dan siapkan cara rollback sebelum perubahan produksi.
