# Pembangun Otomatis dan Manajemen Sistem PlanetBintang

## Identitas dan ruang lingkup
- Nama sistem: Pembangun Otomatis PlanetBintang.
- Repositori: `planetbintang/planetbintang.putihbiru`.
- Cabang sumber: `io`.
- Direktori kerja: `√PB/re_/`.
- Halaman pengelolaan: `halaman/pembangun_otomatis.html`.
- Mesin pemindaian: `halaman/pembangun_otomatis.js`.
- Data daftar sistem: `data/daftar_sistem_dibangun.json`.
- Sistem ini hanya membaca dan menginventarisasi repositori yang ditetapkan; tidak mengubah repositori lain.

## Komponen yang telah dibuat
1. Antarmuka Pembangun Otomatis — halaman kendali pemindaian dan inventaris.
2. Gaya Pembangun Otomatis — tata letak adaptif dengan standar visual putih dan biru.
3. Mesin Pemindaian dan Validasi — membaca pohon GitHub, mengelompokkan berkas, memeriksa berkas inti, ukuran, dan SHA.
4. Daftar Sistem Dibangun — daftar komponen dan status implementasi yang dapat ditinjau.
5. Dokumentasi Pembangunan dan Manajemen — catatan ruang lingkup, status, aturan, dan kontrak backend.

## Fungsi yang dibangun pada antarmuka
- Pemindaian otomatis dimulai ketika halaman dibuka.
- Pemindaian dapat dijalankan ulang melalui tombol kendali.
- Pohon repositori dibaca dari GitHub API pada cabang `io`.
- Daftar berkas dikelompokkan menurut halaman, mesin, aset, data, dokumentasi, dan komponen pendukung.
- Setiap kelompok menampilkan jumlah berkas, ekstensi, dan jalur berkas.
- Pemeriksaan inti memvalidasi keberadaan halaman utama, mesin, autentikasi, integrasi akun, dan indeks repositori.
- Pemeriksaan identitas versi menggunakan SHA yang diberikan Git.
- Daftar dapat disaring berdasarkan nama, status, dan kategori.
- Hasil inventaris dapat diunduh sebagai JSON.
- Pemeriksaan kesehatan backend tersedia secara terpisah.

## Arti status
- **TERDETEKSI**: berkas ditemukan pada pohon repositori.
- **BERKAS LENGKAP**: kelompok memiliki halaman HTML dan skrip JavaScript atau gaya CSS.
- **AKTIF TERUJI**: hanya digunakan untuk layanan yang benar-benar merespons pemeriksaan kesehatan.
- **PERLU PERBAIKAN**: pemeriksaan menemukan berkas inti hilang atau masalah integritas.
- Status kelompok berkas bukan bukti bahwa seluruh fungsi aplikasi telah lulus pengujian fungsional.
- Antarmuka statis yang berhasil dibuka tidak membuktikan API, basis data, autentikasi, atau layanan server aktif.

## Data yang dicatat
- Nama repositori dan cabang sumber.
- Waktu pemindaian.
- Jalur setiap berkas yang ditemukan.
- SHA Git dan ukuran berkas.
- Kategori dan kelompok sistem.
- Jumlah berkas dan ekstensi.
- Status kelengkapan.
- Hasil pemeriksaan integritas.
- Status koneksi backend.

## Cara menjalankan
1. Buka `halaman/pembangun_otomatis.html` melalui situs PlanetBintang.
2. Tunggu pemindaian otomatis selesai.
3. Gunakan pencarian dan penyaring untuk meninjau kelompok sistem.
4. Tekan **Jalankan pembangunan dan pemindaian** untuk memperbarui inventaris.
5. Tekan **Unduh daftar data** untuk menyimpan hasil pemeriksaan dalam JSON.
6. Tekan **Periksa layanan backend** untuk menguji endpoint kesehatan REIC.

## Status penerapan dan batas operasional saat ini
- Status kode: tersimpan pada cabang `io`.
- Status runtime GitHub Pages: belum diverifikasi melalui uji halaman langsung.
- Status backend REIC: belum tersambung dan belum boleh dinyatakan aktif.


- Kode antarmuka, pemindaian pohon repositori publik, pengelompokan, validasi metadata, penyaringan, dan ekspor JSON telah dipasang pada cabang `io`; pelaksanaan langsung tetap memerlukan halaman berhasil dipublikasikan dan diuji.
- Sistem ini belum menulis berkas baru ke cabang Git secara otomatis.
- Sistem ini belum menjalankan kompilasi, uji integrasi server, atau penerapan ke VPS.
- GitHub Pages merupakan penyaji berkas statis; ia tidak menyediakan proses server untuk menyimpan token rahasia atau menjalankan perintah pembangunan.
- Endpoint kesehatan backend menggunakan `/api/reic/v1/kesehatan`. Jika endpoint tidak merespons, backend harus dicatat sebagai belum tersambung.
- Jangan menandai registrasi, autentikasi, basis data, pengelolaan akun, atau manajemen organisasi sebagai aktif produksi sebelum server dan pengujian layanan berhasil.

## Kontrak integrasi backend untuk pembangunan otomatis
Backend REIC dapat mengaktifkan pengelolaan pekerjaan pembangunan melalui kontrak berikut:
- `GET /api/reic/v1/kesehatan` — pemeriksaan kesiapan layanan.
- `POST /api/reic/v1/pembangunan/pemindaian` — membuat pekerjaan pemindaian.
- `POST /api/reic/v1/pembangunan` — mengirim rencana pembangunan tervalidasi.
- `GET /api/reic/v1/pembangunan` — daftar pekerjaan pembangunan.
- `GET /api/reic/v1/pembangunan/{id}` — rincian pekerjaan, keluaran, dan log.
- `POST /api/reic/v1/pembangunan/{id}/hentikan` — menghentikan pekerjaan yang berjalan.

Setiap permintaan perubahan repositori harus memakai autentikasi sisi server, izin berbasis peran, validasi jalur, pencatatan audit, batas ukuran, dan pemeriksaan perubahan sebelum penulisan. Token GitHub tidak boleh ditanam di JavaScript publik, HTML, JSON, atau dokumentasi. Perubahan ke repositori harus dibatasi pada repositori dan cabang yang disetujui.

## Pemeliharaan dan penerimaan
- Jalankan pemindaian setelah perubahan struktur berkas.
- Periksa hasil validasi sebelum menyatakan kelompok lengkap.
- Simpan hasil JSON sebagai bukti inventaris untuk setiap pemeriksaan.
- Uji endpoint backend secara terpisah dari uji antarmuka.
- Tinjau izin pengelola sebelum mengaktifkan penulisan otomatis.
- Jangan menghapus atau mengganti komponen lama sebagai bagian dari pemindaian.


## Sesi dokumentasi berkala
- Halaman Pembangun Otomatis menyediakan kendali **Mulai sesi 30 menit** dan **Hentikan sesi**.
- Setelah sesi dimulai, halaman menjadwalkan pemindaian ulang setiap 30 menit.
- Setiap siklus menyimpan waktu, repositori, cabang, jumlah berkas, jumlah kelompok, dan ringkasan validasi ke penyimpanan lokal peramban.
- Riwayat dibatasi hingga 50 catatan terbaru agar penyimpanan peramban tidak tumbuh tanpa batas.
- Catatan dapat diambil melalui fasilitas ekspor inventaris setelah pemindaian.
- Jadwal berjalan hanya selama halaman tetap terbuka dan peramban mengizinkan eksekusi JavaScript; penangguhan tab, perangkat tidur, penutupan tab, penghapusan data situs, atau pembatasan peramban dapat menunda atau menghentikannya.
- Status sesi dipulihkan ketika halaman dibuka kembali, tetapi pemindaian yang terlewat ketika halaman tertutup tidak dapat dijalankan mundur.
- Fitur ini merupakan penjadwal sisi peramban, bukan pekerja server, bukan layanan latar belakang 24 jam, dan tidak menulis perubahan ke GitHub.
- Kendali pemilik yang aman memerlukan autentikasi peran pada backend REIC; kata sandi maupun token tidak boleh disimpan di JavaScript publik atau repositori.
- Penyimpanan catatan saat ini bersifat lokal pada peramban/perangkat yang menjalankan halaman. Sinkronisasi pusat memerlukan endpoint backend terautentikasi dan basis data.
- GitHub Pages tidak menyediakan proses server terjadwal. Untuk dokumentasi yang tetap berjalan saat halaman ditutup, pasang layanan penjadwal pada backend PlanetBintang dan hubungkan endpoint pekerjaan sesuai kontrak API di atas.


## Integrasi backend yang telah ditambahkan
- Sumber backend Node.js berada di direktori layanan dengan skema SQLite dan panduan penerapan.
- Registrasi, masuk, profil, keluar, token bertanda tangan, dan pencabutan sesi dikelola di sisi server.
- Sesi REIC disimpan pada tabel sesi dan dicabut ketika pengguna keluar.
- Arsip dokumentasi menerima catatan sesi terautentikasi dan menyimpannya pada basis data server.
- Pekerjaan pemindaian server dapat dibuat, dibaca, dan dihentikan melalui antarmuka pembangun; hak pemilik atau administrator diperiksa di backend.
- Catatan audit menyimpan tindakan akun, dokumentasi, dan pengendalian pekerjaan.
- Antarmuka mempertahankan riwayat lokal dan mencoba menyinkronkan catatan ke backend ketika sesi REIC tersedia.
- Sumber backend telah tersimpan di GitHub, tetapi belum berjalan hanya karena berkas disimpan. Infrastruktur Node.js, HTTPS, variabel lingkungan, dan penyimpanan SQLite harus diterapkan terpisah.
