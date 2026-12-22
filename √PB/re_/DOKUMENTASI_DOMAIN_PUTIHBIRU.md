# Pengelolaan Domain PutihBiru

## Tujuan
Pusat ini menyusun identitas subdomain, pemetaan repositori, dan rancangan rekaman DNS dalam ekosistem PlanetBintang melalui menu √/(pb://).

## Batas pelaksanaan
Aplikasi peramban dapat memvalidasi nama, menyimpan daftar lokal, dan mengekspor konfigurasi. Aplikasi tidak mendaftarkan domain, tidak mengubah nameserver, dan tidak menerbitkan sertifikat TLS secara otomatis. Aktivasi publik memerlukan domain induk terdaftar, kendali DNS, layanan hosting, dan verifikasi HTTPS.

## Alur penggunaan
1. Masukkan label subdomain.
2. Masukkan domain induk publik yang sah dan dikuasai.
3. Masukkan nama host tujuan jika sudah ditentukan.
4. Kaitkan repositori tujuan sebagai catatan pemetaan.
5. Buat rancangan dan periksa nama lengkap.
6. Ekspor rekaman DNS, lalu terapkan pada penyedia DNS.
7. Atur domain khusus pada layanan hosting.
8. Verifikasi DNS dan aktifkan HTTPS pada penyedia hosting.

## Format data
Setiap catatan memuat nama, domain induk, nama lengkap, identitas ruang internal .putihbiru, tujuan, jenis rekaman, repositori, waktu pembuatan, dan status rancangan lokal.

## Keamanan
Token akses tidak diminta dan tidak disimpan oleh fitur ini. Data daftar disimpan pada localStorage peramban dan dapat dihapus oleh pengguna. Jangan memasukkan rahasia atau kata sandi ke dalam kolom formulir.

## Standar nama
Gunakan huruf kecil, angka, dan tanda hubung hanya di bagian tengah label. Nama domain induk harus berupa nama domain lengkap yang valid.

## Catatan ruang nama
Nama seperti aplikasi.putihbiru merupakan identitas ruang internal sampai domain induk .putihbiru benar-benar terdaftar dan didelegasikan secara publik. Untuk akses internet, gunakan nama lengkap di bawah domain induk publik yang sah.
