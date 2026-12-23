(() => {
  const $ = id => document.getElementById(id);
  const daftar = $('dataMuat'), simpan = $('dataSimpan'), hapus = $('dataHapus');
  if (!daftar || !simpan) return;
  let pilihan = null;
  const status = $('dataStatus');
  const koleksi = () => $('dataKoleksi').value.trim();
  const tokenAda = () => !!sessionStorage.getItem('pb_re_token');
  async function muat() {
    try {
      const hasil = await PBAPI.minta('/data/' + encodeURIComponent(koleksi()));
      $('dataDaftar').replaceChildren();
      pilihan = null;
      for (const rekaman of hasil.data) {
        const tombol = document.createElement('button');
        tombol.type = 'button'; tombol.className = 'data-item';
        tombol.textContent = rekaman.id + ' · ' + JSON.stringify(rekaman.nilai).slice(0,90);
        tombol.addEventListener('click', () => { pilihan=rekaman.id; $('dataId').value=rekaman.id; $('dataIsi').value=JSON.stringify(rekaman.nilai,null,2); status.textContent='Rekaman dipilih untuk diperbarui atau dihapus.'; });
        $('dataDaftar').append(tombol);
      }
      status.textContent = hasil.data.length + ' rekaman ditemukan pada kelompok ' + koleksi() + '.';
    } catch(e) { status.textContent=e.message; }
  }
  daftar.addEventListener('click',muat);
  simpan.addEventListener('click',async()=>{
    try {
      if (!tokenAda()) throw new Error('Masuk terlebih dahulu untuk mengelola data.');
      const nilai=JSON.parse($('dataIsi').value);
      if (pilihan) await PBAPI.minta('/data/'+encodeURIComponent(koleksi())+'/'+encodeURIComponent(pilihan),{method:'PUT',body:JSON.stringify({data:nilai})});
      else await PBAPI.minta('/data/'+encodeURIComponent(koleksi()),{method:'POST',body:JSON.stringify({data:nilai})});
      status.textContent='Data tersimpan pada peladen.'; pilihan=null; $('dataId').value=''; await muat();
    } catch(e) { status.textContent=e.message; }
  });
  hapus?.addEventListener('click',async()=>{
    try { if(!pilihan) throw new Error('Pilih rekaman yang akan dihapus.'); await PBAPI.minta('/data/'+encodeURIComponent(koleksi())+'/'+encodeURIComponent(pilihan),{method:'DELETE'}); pilihan=null; $('dataIsi').value='{}'; $('dataId').value=''; status.textContent='Rekaman dihapus.'; await muat(); }
    catch(e) { status.textContent=e.message; }
  });
})();
