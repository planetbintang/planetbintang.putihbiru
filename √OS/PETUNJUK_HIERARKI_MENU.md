# Petunjuk Hierarki Menu √OS

## Susunan direktori

Direktori √OS menggunakan 12 folder menu utama sebagai akar navigasi. Seluruh folder turunan ditempatkan di dalam folder menu utama yang sesuai dan mengikuti jalur induk hingga tingkat submenu terdalam.

Indeks `DAFTAR_MENU_1500.md` menjadi acuan jalur folder dan halaman yang ditampilkan oleh pengelola √OS. Setiap jalur folder memiliki halaman HTML dengan nama yang mengikuti nama folder.

## Aturan nama berkas

Untuk folder bernama `nama_submenu`, berkas halaman adalah `.nama_submenu.html` dan berkas tampilannya adalah `.nama_submenu.css`. Berkas petunjuk folder tetap bernama `PETUNJUK.md`.

Contoh susunan:

```text
√OS/
  pusat_kendali/
    .pusat_kendali.html
    .pusat_kendali.css
    PETUNJUK.md
    pembatalan_riwayat/
      .pembatalan_riwayat.html
      .pembatalan_riwayat.css
      PETUNJUK.md
      pemisahan_notifikasi/
        .pemisahan_notifikasi.html
        .pemisahan_notifikasi.css
        PETUNJUK.md
```

## Integrasi navigasi

Pengelola membaca indeks hierarki, mengelompokkan jalur berdasarkan folder menu utama, lalu membangun submenu bertingkat mengikuti urutan direktori. Setiap simpul folder menyediakan tindakan untuk membuka halaman HTML dengan nama yang sama. Berkas CSS yang namanya sepadan dimuat bersama halaman tersebut.

Menu utama dan seluruh submenu dibuka dalam jendela aplikasi √OS. Pencarian, favorit, riwayat, dan ruang kerja kontekstual tetap menggunakan pengelola yang sama.

## Pemeliharaan

- Pertahankan nama folder dan nama berkas dalam Bahasa Indonesia.
- Gunakan garis bawah untuk pemisah kata.
- Jangan menambahkan angka atau tanda hubung pada nama folder dan berkas baru.
- Setiap folder harus memiliki sekurang-kurangnya satu berkas.
- Jangan menghapus halaman, gaya, atau petunjuk lama saat menambahkan submenu.
- Setelah menambah folder, perbarui indeks hierarki agar menu dapat ditemukan dan dibuka.
