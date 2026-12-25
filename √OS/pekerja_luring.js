'use strict';
const NAMA_CACHE='planetbintang_os_inti_v1';
const BERKAS_INTI=['./','./index.html','./tampilan_os.css','./mesin_ruang_kerja_os.js','./pengelola_os.js','./penghubung_sistem.js','./DAFTAR_MENU_UTAMA_1500.md'];
self.addEventListener('install',peristiwa=>{peristiwa.waitUntil(caches.open(NAMA_CACHE).then(cache=>cache.addAll(BERKAS_INTI)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',peristiwa=>{peristiwa.waitUntil(caches.keys().then(daftar=>Promise.all(daftar.filter(nama=>nama.startsWith('planetbintang_os_')&&nama!==NAMA_CACHE).map(nama=>caches.delete(nama)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',peristiwa=>{
 const permintaan=peristiwa.request;
 if(permintaan.method!=='GET')return;
 const alamat=new URL(permintaan.url);
 if(alamat.origin!==self.location.origin)return;
 if(permintaan.mode==='navigate'){
  peristiwa.respondWith(fetch(permintaan).then(jawaban=>{if(jawaban.ok){const salinan=jawaban.clone();caches.open(NAMA_CACHE).then(cache=>cache.put(permintaan,salinan))}return jawaban}).catch(async()=>await caches.match(permintaan)||await caches.match('./index.html')));
  return;
 }
 if(alamat.pathname.includes('/√OS/')){
  peristiwa.respondWith(caches.match(permintaan).then(tersimpan=>tersimpan||fetch(permintaan).then(jawaban=>{if(jawaban.ok){const salinan=jawaban.clone();caches.open(NAMA_CACHE).then(cache=>cache.put(permintaan,salinan))}return jawaban})));
 }
});