(() => {
  const dasar = '/api';
  let status = { aktif:false, nama:'Layanan belum terhubung' };
  async function minta(jalur, opsi={}) {
    const kepala = new Headers(opsi.headers || {});
    kepala.set('accept','application/json');
    if (opsi.body && !kepala.has('content-type')) kepala.set('content-type','application/json');
    let token = null;
    try { token = sessionStorage.getItem('pb_re_token'); } catch { /* Sesi tidak tersedia pada mode privasi tertentu. */ }
    if (token) kepala.set('authorization', 'Bearer ' + token);
    const jawab = await fetch(dasar + jalur, { ...opsi, headers:kepala });
    const hasil = await jawab.json().catch(() => ({}));
    if (!jawab.ok) throw new Error(hasil.galat || 'Permintaan layanan gagal (' + jawab.status + ').');
    return hasil;
  }
  async function periksa() {
    try { status = await minta('/status'); status.aktif = true; }
    catch (e) { status = { aktif:false, nama:'Layanan API tidak tersedia', galat:e.message }; }
    window.dispatchEvent(new CustomEvent('pb:layanan', { detail:status }));
    const el = document.getElementById('footerStatus');
    if (el) el.textContent = status.aktif ? 'API aktif · penyimpanan lokal peladen' : 'API luring · mode berkas statis';
    return status;
  }
  window.PBAPI = Object.freeze({
    minta, periksa, status:() => ({...status}),
    daftar:(email,kataSandi) => minta('/akun/daftar',{method:'POST',body:JSON.stringify({email,kataSandi})}),
    masuk:(email,kataSandi) => minta('/akun/masuk',{method:'POST',body:JSON.stringify({email,kataSandi})}),
    keluar:() => minta('/akun/keluar',{method:'POST',body:'{}'})
  });
  periksa();
  window.setInterval(periksa, 60000);
})();
