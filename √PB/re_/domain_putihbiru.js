(() => {
  "use strict";

  const ambil = id => document.getElementById(id);
  const kunciPenyimpanan = "pb_domain_putihbiru";
  const daftarDomain = [];
  const teksAman = nilai => String(nilai ?? "").replace(/[&<>"']/g, karakter => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[karakter]);

  const namaBagianSah = nilai =>
    /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(nilai);

  const namaDomainSah = nilai =>
    nilai.length <= 253 &&
    nilai.split(".").length >= 2 &&
    nilai.split(".").every(namaBagianSah);

  function tampilkanPesan(pesan, jenis = "informasi") {
    const hasil = ambil("hasilDomain");
    hasil.dataset.jenis = jenis;
    hasil.textContent = pesan;
  }

  function bacaPenyimpanan() {
    try {
      const tersimpan = JSON.parse(localStorage.getItem(kunciPenyimpanan) || "[]");
      daftarDomain.splice(0, daftarDomain.length,
        ...(Array.isArray(tersimpan) ? tersimpan.filter(item =>
          item && typeof item.nama_lengkap === "string"
        ) : [])
      );
    } catch {
      daftarDomain.splice(0, daftarDomain.length);
      tampilkanPesan("Penyimpanan peramban tidak dapat dibaca. Daftar baru akan dimulai.", "peringatan");
    }
  }

  function simpanPenyimpanan() {
    try {
      localStorage.setItem(kunciPenyimpanan, JSON.stringify(daftarDomain));
      return true;
    } catch {
      tampilkanPesan("Peramban menolak penyimpanan. Periksa ruang penyimpanan dan izin situs.", "galat");
      return false;
    }
  }

  function gambarDaftar() {
    const wadah = ambil("daftarDomain");
    if (!daftarDomain.length) {
      wadah.textContent = "Belum ada rancangan domain tersimpan pada perangkat ini.";
      return;
    }

    wadah.innerHTML = daftarDomain.map((item, indeks) => `
      <article class="baris">
        <div>
          <strong>${teksAman(item.nama_lengkap)}</strong>
          <small>Tujuan: ${teksAman(item.tujuan || "Belum ditentukan")}</small>
          <small>Repositori: ${teksAman(item.repositori || "Belum ditentukan")}</small>
          <small>Status: rancangan lokal · ${teksAman(item.dibuat || "Waktu tidak tersedia")}</small>
        </div>
        <button type="button" class="sekunder" data-hapus-domain="${indeks}">Hapus rancangan</button>
      </article>
    `).join("");
  }

  function unduhBerkas(nama, isi, jenis) {
    const alamat = URL.createObjectURL(new Blob([isi], { type: jenis }));
    const tautan = document.createElement("a");
    tautan.href = alamat;
    tautan.download = nama;
    document.body.append(tautan);
    tautan.click();
    tautan.remove();
    window.setTimeout(() => URL.revokeObjectURL(alamat), 1000);
  }

  function buatRancangan(peristiwa) {
    peristiwa.preventDefault();

    const nama = ambil("namaDomain").value.trim().toLowerCase();
    const induk = ambil("domainInduk").value.trim().toLowerCase()
      .replace(/^https?:\/\//, "").replace(/\/$/, "");
    const tujuan = ambil("tujuanDns").value.trim().toLowerCase()
      .replace(/^https?:\/\//, "").replace(/\/$/, "");
    const repositori = ambil("repositori").value.trim();

    if (!namaBagianSah(nama)) {
      tampilkanPesan("Nama subdomain tidak sah. Gunakan huruf kecil, angka, dan tanda hubung di bagian tengah.", "galat");
      return;
    }
    if (!namaDomainSah(induk)) {
      tampilkanPesan("Domain induk harus berupa domain publik terdaftar, misalnya putihbiru.id.", "galat");
      return;
    }
    if (tujuan && !namaDomainSah(tujuan)) {
      tampilkanPesan("Tujuan DNS harus berupa nama host yang sah tanpa jalur atau alamat halaman.", "galat");
      return;
    }

    const lengkap = nama + "." + induk;
    if (daftarDomain.some(item => item.nama_lengkap === lengkap)) {
      tampilkanPesan("Nama domain tersebut sudah tercatat pada daftar lokal.", "peringatan");
      return;
    }

    const item = {
      nama,
      domain_induk: induk,
      nama_lengkap: lengkap,
      ruang_nama_internal: nama + ".putihbiru",
      tujuan,
      jenis_rekaman: tujuan ? "CNAME" : "BELUM_DITENTUKAN",
      repositori,
      dibuat: new Date().toISOString(),
      status: "rancangan_lokal"
    };

    daftarDomain.unshift(item);
    if (!simpanPenyimpanan()) {
      daftarDomain.shift();
      return;
    }

    gambarDaftar();
    tampilkanPesan(
      "Rancangan " + lengkap + " tersimpan. Identitas internal: " +
      item.ruang_nama_internal + ". DNS publik belum diubah dan domain belum didaftarkan.",
      "berhasil"
    );
    ambil("formDomain").reset();
  }

  function hapusRancangan(peristiwa) {
    const tombol = peristiwa.target.closest("[data-hapus-domain]");
    if (!tombol) return;
    const indeks = Number(tombol.dataset.hapusDomain);
    if (!Number.isInteger(indeks) || indeks < 0 || indeks >= daftarDomain.length) return;
    daftarDomain.splice(indeks, 1);
    if (!simpanPenyimpanan()) return;
    gambarDaftar();
  }

  function eksporJson() {
    const isi = JSON.stringify({
      sistem: "PlanetBintang PB://",
      jenis: "Rancangan domain lokal",
      domain: daftarDomain
    }, null, 2);
    unduhBerkas("daftar_domain_putihbiru.json", isi, "application/json;charset=utf-8");
  }

  function eksporDns() {
    const isi = daftarDomain
      .filter(item => item.tujuan)
      .map(item => item.nama + " IN CNAME " + item.tujuan + ".")
      .join("\n");
    unduhBerkas("rekaman_dns_putihbiru.txt", isi ? isi + "\n" : "", "text/plain;charset=utf-8");
  }

  const formulir = ambil("formDomain");
  const daftar = ambil("daftarDomain");
  if (!formulir || !daftar) return;

  formulir.addEventListener("submit", buatRancangan);
  daftar.addEventListener("click", hapusRancangan);
  ambil("eksporJson").addEventListener("click", eksporJson);
  ambil("eksporDns").addEventListener("click", eksporDns);

  bacaPenyimpanan();
  gambarDaftar();
})();