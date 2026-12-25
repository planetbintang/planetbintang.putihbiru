# Otomatisasi pembangunan berkelanjutan

Workflow .github/workflows/pembangunan_otomatis.yml menjalankan satu tahap dari daftar 100 pembangunan setiap 30 menit dan dapat dipicu manual. Targetnya hanya repositori planetbintang/planetbintang.putihbiru, cabang io.

## Konfigurasi wajib
1. Buka Settings → Secrets and variables → Actions pada repositori.
2. Tambahkan rahasia OPENAI_API_KEY berisi kunci API OpenAI yang aktif.
3. Tambahkan variabel OPENAI_MODEL berisi nama model API yang tersedia untuk akun API tersebut.
4. Pastikan izin Actions mengizinkan workflow membuat dan mendorong commit. Workflow memakai GITHUB_TOKEN bawaan dengan izin contents: write.

## Siklus kerja
- Membaca nomor aktif dari status_pembangunan.json.
- Membaca daftar berkas terlacak dan konteks kode.
- Meminta model mengerjakan satu sasaran, maksimal empat berkas per putaran.
- Menolak jalur sensitif, workflow, skrip agen, pengujian, dan dependensi.
- Menjalankan pemeriksaan struktur situs, sintaks JavaScript yang berubah, serta pengujian Node.js yang tersedia.
- Membuat commit dan mendorong perubahan ke cabang io hanya jika pemeriksaan berhasil.

Jika agen gagal atau pemeriksaan tidak lulus, pekerjaan dihentikan dan perubahan tidak didorong. Periksa log Actions sebelum menjalankan ulang. Nomor aktif ikut tersimpan hanya ketika commit berhasil.

## Batasan dan pengamanan
Jadwal GitHub Actions menggunakan waktu UTC dan dapat mengalami keterlambatan antrean. Setiap eksekusi dibatasi 30 menit. Agen tidak boleh mengklaim integrasi backend aktif tanpa bukti kode dan pengujian. Tinjau hasil commit secara berkala.

Daftar kerja berada di alat_pembangunan/daftar_100_pembangunan.md; status berada di alat_pembangunan/status_pembangunan.json.