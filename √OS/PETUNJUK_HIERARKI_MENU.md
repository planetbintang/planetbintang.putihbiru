# Petunjuk Hierarki Menu √OS

## Susunan direktori utama

Direktori `√OS/` secara langsung menaungi 1.500 folder menu utama. Tidak ada 12 folder pengelompokan di atas menu utama. Setiap menu utama menjadi induk bagi seluruh submenu dan sub-submenu miliknya.

Indeks `DAFTAR_MENU_UTAMA_1500.md` menetapkan nama 1.500 menu utama. Indeks `DAFTAR_MENU_1500.md` memetakan seluruh jalur folder dan halaman, termasuk tingkat submenu. Pengelola √OS membaca indeks tersebut untuk membangun navigasi.

## Kedalaman dan penamaan

Setiap menu utama memiliki sembilan tingkat submenu baku. Folder tambahan yang tercantum dalam indeks tetap ditempatkan di bawah menu utama yang sesuai. Nama folder dan nama berkas mengikuti nama fungsi menu, menggunakan Bahasa Indonesia dan garis bawah sebagai pemisah kata.

Untuk folder bernama `nama_menu`, berkas yang berada di dalam folder tersebut adalah:
- `.nama_menu.html` untuk halaman menu.
- `.nama_menu.css` untuk tampilan halaman.
- `PETUNJUK.md` untuk keterangan fungsi folder.

## Contoh susunan

```text
√OS/
  pusat_akun/
    .pusat_akun.html
    .pusat_akun.css
    PETUNJUK.md
    pengaturan_dasar/
      .pengaturan_dasar.html
      .pengaturan_dasar.css
      PETUNJUK.md
      konfigurasi_lanjutan/
        .konfigurasi_lanjutan.html
        .konfigurasi_lanjutan.css
        PETUNJUK.md
        pengelolaan_operasi/
          .pengelolaan_operasi.html
          .pengelolaan_operasi.css
          PETUNJUK.md
```

## Integrasi navigasi

Pengelola menampilkan 1.500 menu utama sebagai kelompok tingkat teratas. Setiap kelompok menyediakan tombol untuk membuka halaman menu utamanya dan pohon navigasi untuk membuka seluruh submenu. Setiap simpul folder membuka halaman HTML dengan nama yang sama dan memuat berkas CSS yang sepadan.

Pencarian, favorit, riwayat, jendela aplikasi, dan ruang kerja kontekstual tetap dikelola oleh pengelola √OS yang sama.

## Pemeliharaan

- Pertahankan tepat 1.500 folder menu utama langsung di bawah `√OS/`.
- Jangan membuat folder pengelompokan tambahan yang menaungi menu utama.
- Tempatkan setiap submenu di dalam folder menu utama yang menjadi induknya.
- Pertahankan nama folder dan berkas dalam Bahasa Indonesia.
- Gunakan garis bawah untuk pemisah kata.
- Jangan menambahkan angka atau tanda hubung pada nama folder dan berkas baru.
- Setiap folder harus memiliki sekurang-kurangnya satu berkas.
- Pertahankan halaman, gaya, dan petunjuk lama saat menambahkan submenu.
- Perbarui indeks hierarki setelah menambah atau memindahkan folder.
