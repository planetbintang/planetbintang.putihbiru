(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const daftar = $('dataMuat'), simpan = $('dataSimpan'), hapus = $('dataHapus');
  const status = $('dataStatus');
  if (!daftar || !simpan || !status) return;

  let pilihan = null;
  const koleksi = () => {
    const nama = $('dataKoleksi')?.value.trim() || '';
    if (!/^[a-zA-Z][a-zA-Z0-9_]{1,47}$/.test(nama)) {
      throw new Error('Nama kelompok harus 2–48 karakter, diawali huruf, dan hanya berisi huruf, angka, atau garis bawah.');
    }
    return nama;
  };
  const tokenAda = () => {
    try { return !!sessionStorage.getItem('pb_re_token'); }
    catch { return false; }
  };
  const tampilkanGalat = error => {
    status.textContent = error?.message || 'Operasi data tidak berhasil.';
  };
  const apiSiap = () => {
    if (!window.PBAPI) throw new Error('Layanan API belum siap. Muat ulang halaman atau jalankan peladen re_.');
    if (!tokenAda()) throw new Error('Masuk terlebih dahulu untuk mengelola data.');
  };

  async function muat() {
    try {
      apiSiap();
      const nama = koleksi();
      const hasil = await PBAPI.minta('/data/' + encodeURIComponent(nama));
      if (!Array.isArray(hasil.data)) throw new Error('Respons peladen tidak sesuai format daftar data.');
      const wadah = $('dataDaftar');
      wadah.replaceChildren();
      pilihan = null;
      $('dataId').value = '';
      for (const rekaman of hasil.data) {
        const tombol = document.createElement('button');
        tombol.type = 'button';
        tombol.className = 'data-item';
        tombol.textContent = String(rekaman.id) + ' · ' + JSON.stringify(rekaman.nilai).slice(0, 90);
        tombol.setAttribute('aria-pressed', 'false');
        tombol.addEventListener('click', () => {
          pilihan = rekaman.id;
          $('dataId').value = rekaman.id;
          $('dataIsi').value = JSON.stringify(rekaman.nilai, null, 2);
          wadah.querySelectorAll('.data-item').forEach(item => item.setAttribute('aria-pressed', String(item === tombol)));
          status.textContent = 'Rekaman dipilih untuk diperbarui atau dihapus.';
        });
        wadah.append(tombol);
      }
      status.textContent = hasil.data.length + ' rekaman ditemukan pada kelompok ' + nama + '.';
    } catch (error) { tampilkanGalat(error); }
  }

  daftar.addEventListener('click', muat);
  simpan.addEventListener('click', async () => {
    try {
      apiSiap();
      const nama = koleksi();
      const nilai = JSON.parse($('dataIsi').value);
      if (nilai === null || typeof nilai !== 'object') throw new Error('Isi rekaman harus berupa objek atau array JSON.');
      if (pilihan) {
        await PBAPI.minta('/data/' + encodeURIComponent(nama) + '/' + encodeURIComponent(pilihan), {
          method:'PUT', body:JSON.stringify({ data:nilai })
        });
      } else {
        await PBAPI.minta('/data/' + encodeURIComponent(nama), {
          method:'POST', body:JSON.stringify({ data:nilai })
        });
      }
      status.textContent = 'Data tersimpan pada peladen.';
      pilihan = null;
      $('dataId').value = '';
      await muat();
    } catch (error) { tampilkanGalat(error); }
  });

  hapus?.addEventListener('click', async () => {
    try {
      apiSiap();
      if (!pilihan) throw new Error('Pilih rekaman yang akan dihapus.');
      const nama = koleksi();
      await PBAPI.minta('/data/' + encodeURIComponent(nama) + '/' + encodeURIComponent(pilihan), { method:'DELETE' });
      pilihan = null;
      $('dataIsi').value = '{}';
      $('dataId').value = '';
      status.textContent = 'Rekaman dihapus.';
      await muat();
    } catch (error) { tampilkanGalat(error); }
  });
})();