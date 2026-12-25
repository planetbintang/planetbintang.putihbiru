(() => {
  'use strict';
  const akar = new URL('../', location.href);
  const tujuan = [
    {nama:'ACCT', jalur:'acct/', fungsi:'Identitas, akun, peran, autentikasi, dan otorisasi.', konfigurasi:'acct/konfigurasi.json'},
    {nama:'SYS', jalur:'sys/', fungsi:'Layanan inti, integrasi, konfigurasi, audit, dan pemantauan.', konfigurasi:'sys/konfigurasi.json'},
    {nama:'STORAGE', jalur:'storage/', fungsi:'Data terkelola, arsip, indeks, dan pencadangan.', konfigurasi:'storage/konfigurasi.json'}
  ];
  const buat = (nama, isi) => {
    const elemen = document.createElement(nama);
    if (isi !== undefined) elemen.textContent = isi;
    return elemen;
  };
  const pasangGaya = () => {
    if (document.getElementById('pb_os_integrasi_gaya')) return;
    const gaya = buat('style');
    gaya.id = 'pb_os_integrasi_gaya';
    gaya.textContent = '.pb_os_integrasi{margin:24px 0 8px;padding:20px;border:1px solid #dce6f2;border-radius:12px;background:#fff}.pb_os_integrasi h2{margin:0;color:#153f70;font-size:19px}.pb_os_integrasi>p{margin:7px 0 15px;color:#71839a;font-size:12px}.pb_os_sistem_kisi{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:11px}.pb_os_sistem{display:flex;flex-direction:column;gap:9px;min-width:0;padding:15px;border:1px solid #dce6f2;border-radius:9px;background:#fbfdff;color:#244563;text-decoration:none}.pb_os_sistem:hover{border-color:#8db9e5;background:#f2f8ff}.pb_os_sistem strong{font-size:14px;color:#1558a6}.pb_os_sistem span{font-size:11px;line-height:1.5;color:#687d95}.pb_os_sistem small{font-size:10px;color:#71839a}.pb_os_status{display:inline-flex;align-self:flex-start;padding:4px 7px;border-radius:5px;background:#eef6ff;color:#1558a6;font-size:10px;font-weight:700}.pb_os_titik{display:flex;flex-wrap:wrap;align-items:center;gap:9px;margin-top:14px;padding-top:13px;border-top:1px solid #e4edf6}.pb_os_titik label{font-size:11px;font-weight:700;color:#405b77}.pb_os_titik input{flex:1;min-width:180px;padding:9px 10px;border:1px solid #d4e1ef;border-radius:7px;font:12px Arial}.pb_os_titik button{padding:9px 12px;border:1px solid #1558a6;border-radius:7px;background:#1558a6;color:#fff;font-weight:700;cursor:pointer}@media(max-width:700px){.pb_os_sistem_kisi{grid-template-columns:1fr}.pb_os_integrasi{padding:14px}}';
    document.head.append(gaya);
  };
  const pasangPanel = async () => {
    const utama = document.querySelector('.isi_utama');
    if (!utama || document.getElementById('pb_os_integrasi')) return;
    pasangGaya();
    const panel = buat('section');
    panel.id = 'pb_os_integrasi';
    panel.className = 'pb_os_integrasi';
    const judul = buat('h2', 'Sistem Inti Terhubung');
    const uraian = buat('p', '√OS terhubung langsung dengan pengelolaan akun, sistem inti, dan penyimpanan PlanetBintang.');
    const kisi = buat('div');
    kisi.className = 'pb_os_sistem_kisi';
    panel.append(judul, uraian, kisi);
    const ringkasan = document.querySelector('.ringkasan_sistem');
    if (ringkasan) ringkasan.insertAdjacentElement('afterend', panel);
    else utama.prepend(panel);
    await Promise.all(tujuan.map(async sistem => {
      const tautan = buat('a');
      tautan.className = 'pb_os_sistem';
      tautan.href = new URL(sistem.jalur, akar).href;
      const nama = buat('strong', sistem.nama);
      const fungsi = buat('span', sistem.fungsi);
      const status = buat('small', 'Memeriksa konfigurasi…');
      const keadaan = buat('b', 'TERHUBUNG');
      keadaan.className = 'pb_os_status';
      tautan.append(nama, fungsi, keadaan, status);
      kisi.append(tautan);
      try {
        const jawaban = await fetch(new URL(sistem.konfigurasi, akar), {cache:'no-store'});
        if (!jawaban.ok) throw new Error('HTTP ' + jawaban.status);
        const data = await jawaban.json();
        status.textContent = 'Konfigurasi terbaca · ' + (data.nama || sistem.nama);
      } catch (galat) {
        keadaan.textContent = 'PERIKSA KONEKSI';
        keadaan.style.background = '#fff4e5';
        keadaan.style.color = '#8a4b08';
        status.textContent = 'Halaman tersedia; konfigurasi belum dapat dibaca.';
      }
    }));
    const jalur = buat('div');
    jalur.className = 'pb_os_titik';
    const label = buat('label', 'Buka berkas bertitik melalui alamat domain');
    label.htmlFor = 'pb_os_jalur_titik';
    const masukan = document.createElement('input');
    masukan.id = 'pb_os_jalur_titik';
    masukan.placeholder = '√OS/nama_menu/.nama_menu.html';
    masukan.autocomplete = 'off';
    const tombol = buat('button', 'Buka berkas');
    tombol.type = 'button';
    tombol.addEventListener('click', () => {
      const nilai = masukan.value.trim().replace(/^\/+/, '');
      if (!nilai.startsWith('√OS/') || !/(^|\/)\.[^/]+\.(?:html?|css)$/i.test(nilai)) {
        masukan.setCustomValidity('Masukkan jalur berkas HTML yang diawali titik di dalam √OS.');
        masukan.reportValidity();
        return;
      }
      masukan.setCustomValidity('');
      location.href = new URL('?pb_titik=' + encodeURIComponent(nilai), akar).href;
    });
    jalur.append(label, masukan, tombol);
    panel.append(jalur);
  };
  const pasangAlamatBerkas = () => {
    const bingkai = document.getElementById('bingkai_aplikasi');
    if (!bingkai || bingkai.dataset.pbAlamatTitik === 'aktif') return;
    bingkai.dataset.pbAlamatTitik = 'aktif';
    bingkai.addEventListener('load', () => {
      try {
        const alamat = new URL(bingkai.src);
        const jalur = decodeURIComponent(alamat.pathname.replace(/^\//, ''));
        if (!jalur.startsWith('√OS/') || !/(^|\/)\.[^/]+\.(?:html?|css)$/i.test(jalur)) return;
        const bilah = bingkai.contentDocument?.getElementById('pb_os_bilah_navigasi');
        if (!bilah || bilah.querySelector('[data-pb-alamat-titik]')) return;
        const tautan = document.createElement('a');
        tautan.className = 'pb_os_tombol';
        tautan.dataset.pbAlamatTitik = 'aktif';
        tautan.textContent = 'Alamat domain';
        tautan.href = new URL('?pb_titik=' + encodeURIComponent(jalur), akar).href;
        bilah.querySelector('.pb_os_aksi')?.append(tautan);
      } catch {}
    });
  };
  pasangPanel();
  pasangAlamatBerkas();
  window.addEventListener('pageshow', pasangPanel);

  const basisDataNama = 'planetbintang_os';
  const tabelNama = 'data_utama';
  const bukaBasisData = () => new Promise((selesai, gagal) => {
    if (!('indexedDB' in window)) { gagal(new Error('Penyimpanan lokal tidak didukung.')); return; }
    const permintaan = indexedDB.open(basisDataNama, 1);
    permintaan.onupgradeneeded = () => {
      const db = permintaan.result;
      if (!db.objectStoreNames.contains(tabelNama)) db.createObjectStore(tabelNama, {keyPath:'id'});
    };
    permintaan.onsuccess = () => selesai(permintaan.result);
    permintaan.onerror = () => gagal(permintaan.error);
  });
  const basisDataSiap = bukaBasisData().catch(() => null);
  const kunciData = nilai => String(nilai || '').trim().replace(/[\\u0000-\\u001f]/g, '').slice(0, 240);
  const siarkan = (nama, data = {}) => {
    const peristiwa = {nama, data, waktu:new Date().toISOString()};
    window.dispatchEvent(new CustomEvent('pb:os', {detail:peristiwa}));
    if ('BroadcastChannel' in window) {
      const saluran = new BroadcastChannel('pb_os_siaran');
      saluran.postMessage(peristiwa);
      saluran.close();
    }
  };
  const penyimpanan = Object.freeze({
    async simpan(kunci, nilai) {
      const id = kunciData(kunci), db = await basisDataSiap;
      if (!id || !db) throw new Error('Penyimpanan utama tidak tersedia atau kunci tidak sah.');
      return new Promise((selesai, gagal) => {
        const tx = db.transaction(tabelNama, 'readwrite');
        tx.objectStore(tabelNama).put({id, nilai, diubah:new Date().toISOString()});
        tx.oncomplete = () => { siarkan('data_disimpan', {kunci:id}); selesai(true); };
        tx.onerror = () => gagal(tx.error || new Error('Penyimpanan gagal.'));
      });
    },
    async baca(kunci) {
      const id = kunciData(kunci), db = await basisDataSiap;
      if (!id || !db) return null;
      return new Promise((selesai, gagal) => {
        const req = db.transaction(tabelNama).objectStore(tabelNama).get(id);
        req.onsuccess = () => selesai(req.result ? req.result.nilai : null);
        req.onerror = () => gagal(req.error);
      });
    },
    async daftar(awalan = '') {
      const db = await basisDataSiap;
      if (!db) return [];
      return new Promise((selesai, gagal) => {
        const req = db.transaction(tabelNama).objectStore(tabelNama).getAll();
        req.onsuccess = () => selesai(req.result.filter(x => x.id.startsWith(String(awalan))).sort((a,b) => a.id.localeCompare(b.id, 'id')));
        req.onerror = () => gagal(req.error);
      });
    },
    async hapus(kunci) {
      const id = kunciData(kunci), db = await basisDataSiap;
      if (!id || !db) throw new Error('Penyimpanan utama tidak tersedia.');
      return new Promise((selesai, gagal) => {
        const tx = db.transaction(tabelNama, 'readwrite');
        tx.objectStore(tabelNama).delete(id);
        tx.oncomplete = () => { siarkan('data_dihapus', {kunci:id}); selesai(true); };
        tx.onerror = () => gagal(tx.error || new Error('Penghapusan gagal.'));
      });
    },
    async status() {
      const db = await basisDataSiap;
      return {nama:'PlanetBintang √OS', status:db ? 'siap' : 'tidak_tersedia', penyimpanan:'IndexedDB', lingkungan:'peramban', daring:navigator.onLine, waktu:new Date().toISOString()};
    }
  });
  window.PBOS = Object.freeze({versi:'1.0.0', akar:new URL('./', location.href).href, penyimpanan, siarkan});
})();