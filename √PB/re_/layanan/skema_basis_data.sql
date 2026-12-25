PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS pengguna(id INTEGER PRIMARY KEY AUTOINCREMENT,nama TEXT NOT NULL,email TEXT NOT NULL UNIQUE COLLATE NOCASE,hash_sandi TEXT NOT NULL,peran TEXT NOT NULL DEFAULT 'pengguna' CHECK(peran IN ('pengguna','pengurus','administrator','pemilik')),status TEXT NOT NULL DEFAULT 'aktif' CHECK(status IN ('aktif','ditangguhkan','ditutup')),dibuat_pada TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,masuk_terakhir TEXT);
CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY AUTOINCREMENT,pengguna_id INTEGER REFERENCES pengguna(id),jenis TEXT NOT NULL,halaman TEXT,alamat_ip TEXT,detail TEXT,dibuat_pada TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS indeks_audit_waktu ON audit(dibuat_pada);
CREATE TABLE IF NOT EXISTS dokumentasi_sesi(id INTEGER PRIMARY KEY AUTOINCREMENT,pengguna_id INTEGER NOT NULL REFERENCES pengguna(id),repo TEXT NOT NULL,cabang TEXT NOT NULL,status TEXT NOT NULL,ringkasan TEXT NOT NULL,isi TEXT,waktu TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS indeks_dokumentasi_pengguna ON dokumentasi_sesi(pengguna_id,waktu);
CREATE TABLE IF NOT EXISTS pekerjaan(id TEXT PRIMARY KEY,pengguna_id INTEGER NOT NULL REFERENCES pengguna(id),jenis TEXT NOT NULL,status TEXT NOT NULL CHECK(status IN ('menunggu','berjalan','selesai','gagal','dihentikan')),hasil TEXT,dibuat_pada TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,mulai_pada TEXT,selesai_pada TEXT);
CREATE INDEX IF NOT EXISTS indeks_pekerjaan_status ON pekerjaan(status,dibuat_pada);
CREATE TABLE IF NOT EXISTS sesi(id TEXT PRIMARY KEY,pengguna_id INTEGER NOT NULL REFERENCES pengguna(id),kadaluarsa INTEGER NOT NULL,dicabut INTEGER NOT NULL DEFAULT 0,dibuat_pada TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS indeks_sesi_pengguna ON sesi(pengguna_id,kadaluarsa);

CREATE TABLE IF NOT EXISTS data_pengguna(
 id TEXT PRIMARY KEY,
 pengguna_id INTEGER NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE,
 koleksi TEXT NOT NULL,
 data TEXT NOT NULL CHECK(json_valid(data)),
 versi INTEGER NOT NULL DEFAULT 1,
 dibuat_pada TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 diperbarui_pada TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS indeks_data_pengguna_koleksi ON data_pengguna(pengguna_id,koleksi,diperbarui_pada);
