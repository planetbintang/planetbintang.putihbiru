# Petunjuk Penyimpanan Utama √OS

Direktori `√OS/` merupakan pusat penyimpanan utama bagi seluruh 1.500 folder menu utama √OS pada repositori ini.

- Seluruh 1.500 folder menu utama ditempatkan langsung di bawah direktori `√OS/`.
- Nama folder menjadi identitas menu utama dan menjadi dasar pemetaan submenu.
- Folder bertingkat di dalam setiap folder menu menjadi tempat penyimpanan submenu dan sub-submenu.
- Berkas halaman menggunakan nama direktori dengan awalan titik dan akhiran `.html`.
- Berkas gaya menggunakan nama direktori dengan awalan titik dan akhiran `.css`.
- Berkas pengelola, antarmuka, konfigurasi, dokumentasi, dan data inti √OS tetap disimpan di pusat `√OS/`.
- Jalur pemuatan menu dihitung relatif terhadap pusat `√OS/`, tanpa menggandakan awalan direktori.
- Berkas, fungsi, dan konfigurasi lama dipertahankan; pemindahan atau penghapusan hanya dilakukan jika diminta secara khusus.
- Penambahan submenu tetap berada di bawah folder menu induknya.
- Antarmuka, nama berkas baru, dan dokumentasi menggunakan Bahasa Indonesia.

## Ketetapan struktur

```text
√OS/
├── folder_menu_utama/
│   ├── .folder_menu_utama.html
│   ├── .folder_menu_utama.css
│   └── submenu/
├── DAFTAR_MENU_UTAMA_1500.md
├── index.html
├── mesin_ruang_kerja_os.js
└── pengelola_os.js
```

Direktori `√OS/` adalah akar penyimpanan menu, submenu, dan sub-submenu. Tidak diperlukan direktori penyimpanan menu utama terpisah di luar pusat ini.
