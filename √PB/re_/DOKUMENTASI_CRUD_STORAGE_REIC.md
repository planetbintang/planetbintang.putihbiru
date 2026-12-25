# REIC CRUD dan STORAGE

## Jalur data
Antarmuka PlanetBintang menggunakan Fetch API ke \`/api/reic/v1\`. Server REIC memvalidasi sesi, membatasi kepemilikan setiap catatan, lalu menyimpan data pada SQLite persisten di server.

## Operasi
- \`GET /data?koleksi=prompt\` membaca daftar catatan milik pengguna aktif.
- \`GET /data/{id}\` membaca satu catatan.
- \`POST /data\` membuat catatan baru dengan \`koleksi\` dan objek \`data\`.
- \`PUT /data/{id}\` mengganti seluruh objek data.
- \`PATCH /data/{id}\` mengubah sebagian properti objek.
- \`DELETE /data/{id}\` menghapus catatan milik pengguna aktif.
- Semua rute memerlukan token sesi REIC dan menggunakan HTTPS melalui proksi produksi.
- Setiap perubahan dicatat pada tabel audit.
- Setiap catatan dibatasi 64 KB; daftar dibatasi paling banyak 200 catatan.
- Kolom versi mendukung pemeriksaan konflik saat perubahan bersamaan.
- Pengguna hanya dapat membaca, mengubah, dan menghapus catatan miliknya sendiri.

## Integrasi antarmuka
Berkas \`integrasi_data_reic.js\` menyediakan \`window.PB_DATA_REIC\` dengan fungsi \`ambil\`, \`baca\`, \`buat\`, \`ganti\`, \`ubah\`, \`hapus\`, dan \`simpanFormulir\`.

Formulir yang memang menyimpan data harus diberi atribut \`data-reic-koleksi="nama_koleksi"\`. Untuk memperbarui catatan yang sudah ada, isi \`data-reic-id\` dengan identitas catatan. Formulir autentikasi dikecualikan. Kata sandi, token, berkas, dan nama kolom rahasia tidak ikut dikirim oleh pengikat formulir.

## Batas penerapan
Kode backend dan integrasi sumber tersedia pada repositori. GitHub Pages hanya menyajikan berkas statis dan tidak menjalankan Node.js. Agar fungsi produksi aktif, pasang layanan Node.js 20+, dependensi, rahasia lingkungan, SQLite persisten, HTTPS, dan proksi \`/api/reic/v1\` pada server PlanetBintang. Verifikasi \`GET /api/reic/v1/kesehatan\` sebelum menyatakan layanan aktif. Jangan menyimpan kata sandi, token, atau data pribadi pada repositori publik.
