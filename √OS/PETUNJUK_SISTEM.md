# √OS — Sistem Operasi PlanetBintang

√OS adalah direktori akar sistem sekaligus pusat penyimpanan utama seluruh 1.500 folder menu utama PlanetBintang pada repositori ini.

## Pusat penyimpanan utama

- Jalur akar penyimpanan: `√OS/`.
- Jumlah direktori menu utama langsung: tepat 1.500 folder.
- Seluruh folder menu utama ditempatkan langsung di bawah `√OS/`, tanpa direktori kategori perantara.
- Sembilan tingkat submenu berada di dalam masing-masing folder menu utama.
- Indeks nama dan susunan menu dikelola melalui `DAFTAR_MENU_UTAMA_1500.md`.
- Pengelola antarmuka √OS menggunakan direktori tempat berkas pengelola berada sebagai akar relatif penyimpanan (`./`).
- Berkas halaman, gaya tampilan, petunjuk, dan seluruh subfolder menu tetap berada dalam pohon direktori √OS.

## Pusat penyimpanan utama

Direktori `√OS/` pada akar repositori merupakan pusat penyimpanan utama untuk seluruh 1.500 folder menu. Setiap folder menu utama ditempatkan langsung di dalam `√OS/`, bukan di direktori luar atau repositori lain. Sembilan tingkat submenu tetap berada di dalam folder menu induknya. Indeks `DAFTAR_MENU_UTAMA_1500.md` menjadi sumber nama dan urutan menu, sedangkan `pengelola_os.js` menggunakan lokasi direktori `√OS/` sebagai akar pembacaan indeks dan pembentukan alamat halaman.

Pemeriksaan pohon Git pada cabang `io` menunjukkan tepat 1.500 direktori tingkat pertama di dalam `√OS/`. Berkas sistem inti tetap berada di akar `√OS/` bersama folder-folder tersebut.

## Tujuan

- Menjadi pusat penyimpanan dan pengelolaan seluruh menu √OS.
- Menjadi tempat pengembangan inti sistem operasi dan lingkungan kerja digital PlanetBintang.
- Menghubungkan antarmuka, layanan, penyimpanan, keamanan, dan pengelolaan aplikasi.
- Mempertahankan kode, berkas, subfolder, dan fitur lama.
- Menggunakan penamaan berbahasa Indonesia dengan garis bawah sebagai pemisah kata.

## Ketentuan pengelolaan

1. Semua 1.500 folder menu utama harus tetap berada langsung di bawah `√OS/`.
2. Folder menu tidak dipindahkan ke luar direktori akar √OS tanpa persetujuan.
3. Penambahan submenu dilakukan di dalam folder menu induknya.
4. Indeks menu harus sesuai dengan nama folder yang tersedia.
5. Konflik nama berkas harus diperiksa sebelum pemindahan atau penimpaan.
6. Perubahan tidak boleh menghapus fitur lama tanpa persetujuan.
7. Tidak membuat alur GitHub Actions untuk pembangunan atau publikasi.
8. Rahasia dan kredensial tidak disimpan di dalam repositori.

## Status penyimpanan

Direktori akar √OS telah diverifikasi memiliki tepat 1.500 direktori menu utama langsung. Akar relatif pengelola menu diarahkan ke direktori √OS itu sendiri.
