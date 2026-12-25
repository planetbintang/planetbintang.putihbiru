# Petunjuk Hierarki Menu √OS

## Susunan direktori

`√OS/` memiliki tepat 1.500 direktori menu utama yang berdiri sejajar. Tidak ada 12 folder pengelompokan yang menaungi menu utama. Nama menu utama mengacu pada `DAFTAR_MENU_UTAMA_1500.md`.

Setiap menu utama menjadi induk langsung bagi seluruh folder submenu dan subsubmenu yang berkaitan. Susunan anak mengikuti hierarki direktori, bukan diletakkan di bawah kelompok menu tambahan.

## Aturan nama berkas

Untuk folder bernama `nama_menu`, berkas halaman adalah `.nama_menu.html`, berkas tampilan adalah `.nama_menu.css`, dan berkas petunjuk adalah `PETUNJUK.md`. Aturan yang sama berlaku pada setiap folder submenu.

Contoh susunan:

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
  pusat_pengguna/
    .pusat_pengguna.html
    .pusat_pengguna.css
    PETUNJUK.md
```

## Integrasi navigasi

Pengelola √OS membaca daftar 1.500 nama menu utama dari `DAFTAR_MENU_UTAMA_1500.md`. Setiap menu dibuka dari folder akarnya. Seluruh submenu harus tetap berada di dalam folder induk menu yang sesuai dan memakai nama berkas yang mengikuti nama folder.

Pencarian, favorit, riwayat, jendela aplikasi, dan ruang kerja kontekstual tetap menggunakan pengelola yang sama.

## Pemeliharaan

- Pertahankan nama folder dan berkas dalam Bahasa Indonesia.
- Gunakan garis bawah sebagai pemisah kata.
- Jangan gunakan angka atau tanda hubung pada nama folder dan berkas baru.
- Setiap folder harus memiliki sekurang-kurangnya satu berkas.
- Pertahankan halaman, gaya, dan petunjuk lama.
- Perbarui indeks menu utama setelah perubahan struktur.
