# Petunjuk Hierarki Menu √OS

## Susunan utama

Direktori √OS memiliki tepat 1.500 folder menu utama pada tingkat akar. Setiap folder menu utama berdiri sejajar dan tidak dinaungi oleh kelompok menu perantara.

Setiap menu utama memiliki sembilan tingkat submenu dengan urutan yang sama:

1. `pengaturan_dasar`
2. `konfigurasi_lanjutan`
3. `pengelolaan_operasi`
4. `pengendalian_akses`
5. `integrasi_layanan`
6. `pemantauan_kinerja`
7. `pencatatan_aktivitas`
8. `pemulihan_layanan`
9. `administrasi_menu`

Dengan demikian, direktori menyediakan 1.500 menu utama dan 13.500 simpul submenu, atau 15.000 halaman menu.

Indeks resmi adalah `DAFTAR_MENU_UTAMA_1500.md`. Setiap folder memiliki halaman HTML, lembar gaya CSS, dan PETUNJUK.md dengan nama yang mengikuti foldernya.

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
```

## Integrasi navigasi

Pengelola membaca indeks resmi, menampilkan 1.500 folder akar sebagai menu utama, dan menyusun sembilan tingkat submenu di bawah menu induknya. Setiap halaman dibuka dalam jendela aplikasi √OS. Pencarian, favorit, riwayat, dan ruang kerja tetap menggunakan pengelola yang sama.

## Ketentuan pemeliharaan

- Semua nama folder dan berkas menggunakan Bahasa Indonesia.
- Gunakan garis bawah sebagai pemisah kata.
- Jangan menggunakan angka atau tanda hubung dalam nama folder dan berkas.
- Jangan membuat direktori kosong.
- Pertahankan berkas dan fungsi lama pada menu yang sudah tersedia.
- Folder kelompok perantara dari susunan lama tidak digunakan lagi sebagai menu utama.
