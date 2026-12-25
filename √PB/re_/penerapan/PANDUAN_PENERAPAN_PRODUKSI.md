# Penerapan produksi layanan REIC

## Cakupan
Paket ini hanya membangun layanan untuk repositori planetbintang/planetbintang.putihbiru. Tidak mengubah repositori lain dan tidak membuat alur kerja GitHub Actions.

## Persiapan server
- Sediakan Linux server dengan Docker Engine dan Docker Compose Plugin.
- Sediakan nama host API yang sama dengan asal halaman, atau atur CORS secara khusus bila domain API berbeda. Pilihan utama adalah proksi satu asal pada /api/reic/v1.
- Pasang Nginx atau proksi HTTPS yang sudah memiliki sertifikat TLS sah.
- Pastikan port 8787 hanya terikat pada loopback server, bukan alamat publik.
- Pastikan ruang disk cukup dan volume Docker persisten tidak dihapus saat pembaruan.

## Rahasia
1. Salin .env.penerapan.example menjadi .env.penerapan.
2. Buat dua rahasia berbeda dengan perintah openssl rand -hex 32.
3. Isi REIC_KUNCI_TANDA_TANGAN dan REIC_SALT dengan hasil acak yang berbeda.
4. Isi email pemilik dan kata sandi pemilik yang kuat. Jangan mengirim rahasia ke repositori, percakapan, atau log.
5. Atur REIC_PROXY_TRUST sesuai alamat jaringan proksi yang benar-benar menghubungi kontainer. Nilai loopback hanya tepat jika proksi berada di lingkungan jaringan yang sama dengan layanan. Jangan mempercayai semua proksi.
6. Lindungi berkas .env.penerapan dengan izin baca hanya untuk administrator server.

## Pembangunan dan mulai
Dari akar repositori, jalankan:
- docker compose --env-file √PB/re_/penerapan/.env.penerapan -f √PB/re_/penerapan/susunan_layanan.yml build
- docker compose --env-file √PB/re_/penerapan/.env.penerapan -f √PB/re_/penerapan/susunan_layanan.yml up -d
- docker compose --env-file √PB/re_/penerapan/.env.penerapan -f √PB/re_/penerapan/susunan_layanan.yml ps
- curl --fail http://127.0.0.1:8787/api/reic/v1/kesehatan

## Proksi HTTPS
Masukkan isi proksi_nginx.conf ke dalam server HTTPS domain situs. Pastikan sertifikat TLS telah aktif. Uji konfigurasi Nginx sebelum memuat ulang. Endpoint publik yang wajib berhasil adalah https://NAMA_DOMAIN/api/reic/v1/kesehatan. Ganti NAMA_DOMAIN dengan domain yang memang dimiliki dan dikendalikan.

## Pemeriksaan penerimaan
- Registrasi akun pengguna baru menghasilkan peran pengguna, bukan administrator.
- Login menghasilkan token yang diterima oleh /profil.
- Data CRUD hanya dapat dibaca oleh pemilik catatan.
- Pengguna lain tidak dapat mengubah atau menghapus catatan tersebut.
- Restart kontainer tidak menghilangkan data.
- Healthcheck kontainer berstatus sehat.
- Uji integrasi dijalankan pada server pembangunan dengan npm test.

## Cadangan dan pemulihan
- Jalankan pencadangan konsisten melalui docker exec planetbintang_reic npm run backup.
- Berkas cadangan dibuat pada /data/cadangan di volume persisten dan diberi izin baca terbatas.
- Salin cadangan ke lokasi terpisah yang terenkripsi; volume yang sama bukan cadangan bencana.
- Tetapkan jadwal pencadangan dari penjadwal server yang sudah dikelola administrator. Jangan menambahkan GitHub Actions.
- Uji pemulihan pada layanan terpisah sebelum mengganti basis data produksi.
- Gunakan docker volume inspect planetbintang_penyimpanan_reic untuk memeriksa lokasi volume.

## Alamat proksi tepercaya
- Proksi Nginx pada host yang meneruskan ke port loopback Docker biasanya terlihat oleh kontainer sebagai alamat gerbang jaringan Docker, bukan 127.0.0.1.
- Periksa alamat gerbang dengan docker network inspect bridge --format '{{(index .IPAM.Config 0).Gateway}}'.
- Atur REIC_PROXY_TRUST pada .env.penerapan ke alamat gerbang aktual dengan akhiran /32, misalnya 172.17.0.1/32 hanya jika itu hasil pemeriksaan server tersebut.
- Jangan memakai contoh alamat tanpa verifikasi dan jangan mengatur nilai ke 0.0.0.0/0 atau true.
- Mulai ulang layanan setelah perubahan konfigurasi proksi.

## Batas
Berkas ini menyiapkan konfigurasi penerapan. Pembuatan berkas di GitHub tidak memasang Docker, DNS, TLS, atau server. Layanan hanya dinyatakan aktif setelah healthcheck lokal dan endpoint HTTPS publik berhasil diperiksa.
