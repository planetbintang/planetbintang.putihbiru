/* Direktori repositori PlanetBintang · antarmuka bahasa Indonesia */
(() => {
  "use strict";
  const akar = document.querySelector("[data-pusat-repositori]");
  if (!akar) return;
  const daftar = akar.querySelector("[data-daftar-repositori]");
  const cari = akar.querySelector("[data-cari-repositori]");
  const saring = akar.querySelector("[data-saring-repositori]");
  const hitung = akar.querySelector("[data-hitung-repositori]");
  const info = akar.querySelector("[data-info-repositori]");
  const tombolMuat = akar.querySelector("[data-muat-repositori]");
  let repositori = [];
  const alamatSkrip = document.currentScript?.src;
  const alamatKatalog = alamatSkrip ? new URL("data_repositori_planetbintang.json", alamatSkrip).href : "./aset/data_repositori_planetbintang.json";
  const aman = (nilai) => String(nilai ?? "").replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function gambarKartu(item) {
    const privat = item.akses === "private";
    const label = privat ? "PRIVAT · PERLU AKSES" : "PUBLIK";
    const kelas = privat ? "status privat" : "status publik";
    const url = "https://github.com/planetbintang/" + encodeURIComponent(item.nama);
    return '<article class="kartu_repositori_pb"><div class="kartu_repositori_kepala"><span class="ikon_repositori_pb" aria-hidden="true">▤</span><span class="' + kelas + '">' + label + '</span></div><h3>' + aman(item.nama) + '</h3><p class="jalur_repositori_pb">' + aman(item.repositori) + '</p><div class="rincian_repositori_pb"><span>Cabang: <b>' + aman(item.cabang_utama) + '</b></span><span>' + (item.arsip ? "Repositori arsip" : "Repositori aktif") + '</span></div><a href="' + aman(url) + '" target="_blank" rel="noopener noreferrer">Buka repositori di GitHub ↗</a></article>';
  }
  function tampilkan() {
    const kata = (cari?.value || "").trim().toLocaleLowerCase("id");
    const jenis = saring?.value || "semua";
    const hasil = repositori.filter((item) => {
      const cocokKata = [item.nama,item.repositori,item.cabang_utama].join(" ").toLocaleLowerCase("id").includes(kata);
      const cocokJenis = jenis === "semua" || item.akses === jenis;
      return cocokKata && cocokJenis;
    });
    if (hitung) hitung.textContent = hasil.length + " dari " + repositori.length + " repositori";
    if (daftar) daftar.innerHTML = hasil.length ? hasil.map(gambarKartu).join("") : '<p class="kosong_repositori_pb">Tidak ada repositori yang sesuai dengan pencarian.</p>';
  }
  async function muat() {
    if (tombolMuat) { tombolMuat.disabled = true; tombolMuat.textContent = "Memuat…"; }
    try {
      const jawaban = await fetch(alamatKatalog, {cache:"no-store"});
      if (!jawaban.ok) throw new Error("Daftar repositori tidak dapat dibaca.");
      const data = await jawaban.json();
      repositori = (Array.isArray(data.repositori) ? data.repositori : []).filter((item) => {
        const nama = String(item.nama ?? "").trim();
        const repositoriIndeks = /^[A-Za-z0-9]$/.test(nama);
        return item.tampilkan_publik !== false && !repositoriIndeks;
      });
      tampilkan();
      if (info) info.textContent = "Data katalog " + (data.diperbarui ? new Date(data.diperbarui).toLocaleString("id-ID") : "tersedia") + ". Repositori bernama satu karakter A–Z, a–z, atau 0–9 dikecualikan dari direktori publik pada lapisan data dan tampilan; repositori sumber tidak dihapus atau diubah. Sinkronisasi langsung memerlukan layanan server dan autentikasi GitHub.";
    } catch (kesalahan) {
      if (daftar) daftar.innerHTML = '<p class="kosong_repositori_pb">Data repositori gagal dimuat. Periksa berkas katalog dan koneksi situs.</p>';
      if (info) info.textContent = kesalahan.message;
    } finally {
      if (tombolMuat) { tombolMuat.disabled = false; tombolMuat.textContent = "Muat ulang daftar"; }
    }
  }
  cari?.addEventListener("input", tampilkan);
  saring?.addEventListener("change", tampilkan);
  tombolMuat?.addEventListener("click", muat);
  muat();
})();