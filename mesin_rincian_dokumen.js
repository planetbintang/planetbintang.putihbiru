/* Mesin rincian teknis untuk seluruh dokumentasi PlanetBintang. */
(function () {
  "use strict";
  const teks = (nilai) => String(nilai || "").replace(/\s+/g, " ").trim();
  const buat = (nama, isi, kelas) => {
    const elemen = document.createElement(nama);
    if (kelas) elemen.className = kelas;
    elemen.textContent = isi;
    return elemen;
  };
  const limaRincian = (judul) => [
    ["Ruang lingkup dan tujuan", "Tetapkan batas fungsi poin ini, pihak yang menggunakan, kebutuhan yang diselesaikan, serta hal yang tidak termasuk dalam kewenangannya."],
    ["Masukan dan prasyarat", "Periksa sumber data, format, tipe, kelengkapan, izin akses, versi, dan kondisi awal sebelum proses dijalankan."],
    ["Algoritma dan alur proses", "Jalankan urutan validasi, normalisasi, pemrosesan, pencatatan, dan penanganan kegagalan secara deterministik."],
    ["Keluaran dan hubungan sistem", "Hasil harus memiliki bentuk yang konsisten, dapat ditelusuri ke sumber, serta diserahkan melalui antarmuka atau kontrak yang ditetapkan."],
    ["Pengujian, keamanan, dan status", "Uji kondisi normal, batas, data tidak sah, akses tanpa izin, kegagalan, dan pemulihan; tandai aktif hanya jika bukti pelaksanaan tersedia."]
  ].map((butir, i) => ({judul: butir[0], uraian: butir[1], kode: i + 1, pokok: judul}));
  const kodePoin = (judul, nomor) => [
    "/* KONTRAK RINCIAN PLANETBINTANG */",
    "const kontrak = {",
    '  identitas: "' + judul.replace(/\\/g, "\\\\").replace(/"/g, '\\"').slice(0, 140) + '",',
    '  kode: "PB-DOK-' + String(nomor).padStart(3, "0") + '",',
    '  masukan: ["sumber", "format", "izin", "versi"],',
    '  proses: ["validasi", "normalisasi", "pemrosesan", "pencatatan"],',
    '  keluaran: ["hasil", "status", "jejak_audit"],',
    '  status: "PERLU_VERIFIKASI" ',
    "};",
    "fungsi validasiKontrak(data) {",
    '  jika (!data.identitas || !data.kode) kembalikan SALAH;',
    '  jika (!data.masukan.length || !data.proses.length) kembalikan SALAH;',
    '  jika (!data.keluaran.length) kembalikan SALAH;',
    '  kembalikan BENAR;',
    "}",
    "/* 0 = BELUM TERVERIFIKASI; 1 = TERUJI PADA LINGKUNGAN SASARAN */",
    "/* Penanda dokumentasi tidak mengaktifkan layanan eksternal. */"
  ].join("\n");
  const tambahRincian = (wadah, judul, nomor) => {
    if (wadah.querySelector(":scope > [data-rincian-pb]")) return;
    const bagian = document.createElement("section");
    bagian.dataset.rincianPb = "aktif";
    bagian.className = "rincian_teknis_pb";
    bagian.append(buat("h4", "Lima subpoin rincian dan sistem kode"));
    const daftar = document.createElement("ol");
    daftar.className = "subpoin_teknis_pb";
    limaRincian(judul).forEach((butir) => {
      const item = document.createElement("li");
      const tebal = document.createElement("strong");
      tebal.textContent = butir.judul + ". ";
      item.append(tebal, document.createTextNode(butir.uraian));
      daftar.append(item);
    });
    bagian.append(daftar);
    const label = buat("h4", "Blok kode kontrak sistem");
    const kode = buat("pre", kodePoin(judul, nomor), "kode_sistem_pb");
    bagian.append(label, kode);
    wadah.append(bagian);
  };
  const jalankan = () => {
    const utama = document.querySelector("main");
    if (!utama) return;
    const gaya = document.createElement("style");
    gaya.textContent = ".rincian_teknis_pb{margin:18px 0;padding:16px;border:1px solid #c9dced;background:#f5faff;color:#173b61}.rincian_teknis_pb h4{margin:8px 0;color:#1459a6}.subpoin_teknis_pb{padding-left:24px}.subpoin_teknis_pb li{padding:5px 0}.kode_sistem_pb{white-space:pre-wrap;overflow-wrap:anywhere;padding:14px;background:#10243d;color:#e8f2ff;border-radius:8px;font:12px/1.6 ui-monospace,monospace}";
    document.head.append(gaya);
    let nomor = 1;
    utama.querySelectorAll("article.sistem").forEach((artikel) => {
      const kepala = artikel.querySelector("h3");
      const judul = teks(kepala && kepala.textContent) || "Poin sistem PlanetBintang";
      tambahRincian(artikel, judul, nomor++);
    });
    utama.querySelectorAll(".isi_dokumen > ol > li, main > ol > li").forEach((poin) => {
      const judul = teks(poin.firstChild && poin.firstChild.textContent) || teks(poin.textContent).slice(0, 100);
      tambahRincian(poin, judul, nomor++);
    });
    utama.querySelectorAll(":scope > section, :scope > .panel").forEach((bagian) => {
      if (bagian.closest("article.sistem") || bagian.classList.contains("alat") || bagian.classList.contains("hero")) return;
      const kepala = bagian.querySelector(":scope > h2, :scope > h3");
      if (kepala) tambahRincian(bagian, teks(kepala.textContent), nomor++);
    });
    const penanda = document.createElement("p");
    penanda.className = "catatan";
    penanda.dataset.statusMesinPb = "aktif";
    penanda.textContent = "Mesin rincian dokumentasi aktif pada halaman ini. Kode dan subpoin merupakan kontrak teknis dokumentasi; status layanan produksi tetap memerlukan pengujian runtime dan bukti koneksi.";
    utama.append(penanda);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", jalankan, {once:true});
  else jalankan();
})();