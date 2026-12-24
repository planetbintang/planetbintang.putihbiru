(() => {
"use strict";
const KONFIGURASI = {
  pemilik: "planetbintang",
  repositori: "planetbintang.putihbiru",
  cabang: "io",
  akar: "√PB/re_/",
  api: "/api/reic/v1",
  kesehatan: "/api/reic/v1/kesehatan"
};
const elemen = id => document.getElementById(id);
const keadaan = { berkas: [], sistem: [], validasi: [], waktu: null, layanan: "belum_diperiksa" };
const kelompok = [
  { id:"halaman", nama:"Antarmuka dan halaman", cocok:p=>p.includes("/halaman/") && /\.(html|css|js)$/.test(p) },
  { id:"mesin", nama:"Mesin dan integrasi", cocok:p=>/\/mesin|integrasi|autentikasi/.test(p) },
  { id:"aset", nama:"Aset sistem", cocok:p=>p.includes("/aset/") },
  { id:"data", nama:"Data dan indeks", cocok:p=>p.includes("/data/") || /indeks_.*\.json$/.test(p) },
  { id:"dokumentasi", nama:"Dokumentasi", cocok:p=>/\.md$/.test(p) || p.includes("/dokumentasi_reic/") },
  { id:"lainnya", nama:"Komponen pendukung", cocok:()=>true }
];
function tulisStatus(teks, warna) {
  const simpul=elemen("status_koneksi");
  simpul.lastElementChild.textContent=teks;
  simpul.querySelector(".titik").style.background=warna || "#8a9bb0";
}
function kelompokBerkas(jalur) { return kelompok.find(k=>k.cocok(jalur)) || kelompok.at(-1); }
function aman(teks) {
  return String(teks ?? "").replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
async function ambilPohon() {
  const url=`https://api.github.com/repos/${KONFIGURASI.pemilik}/${KONFIGURASI.repositori}/git/trees/${encodeURIComponent(KONFIGURASI.cabang)}?recursive=1`;
  const jawaban=await fetch(url,{headers:{Accept:"application/vnd.github+json"}});
  if(!jawaban.ok) throw new Error("GitHub mengembalikan status "+jawaban.status);
  const data=await jawaban.json();
  if(data.truncated) throw new Error("Pohon repositori terpotong; inventaris tidak dinyatakan lengkap.");
  return (data.tree || []).filter(item=>item.type==="blob" && item.path.startsWith(KONFIGURASI.akar)).map(item=>({
    jalur:item.path,
    sha:item.sha,
    ukuran:item.size ?? null,
    nama:item.path.split("/").pop(),
    kategori:kelompokBerkas(item.path).id,
    jenis:item.path.split(".").pop().toLowerCase()
  }));
}
function susunSistem(berkas) {
  const peta=new Map();
  for(const item of berkas) {
    const bagian=item.jalur.slice(KONFIGURASI.akar.length).split("/");
    const nama=bagian.length>1?bagian[0]:bagian[0].replace(/\.[^.]+$/,"");
    const kunci=bagian.length>1?bagian[0]: "akar_re_";
    if(!peta.has(kunci)) peta.set(kunci,{id:kunci,nama:kunci.replaceAll("_"," "),berkas:[],kategori:item.kategori});
    peta.get(kunci).berkas.push(item);
  }
  const sistem=[...peta.values()].map(s=>{
    const ekstensi=new Set(s.berkas.map(x=>x.jenis));
    const punyaHalaman=s.berkas.some(x=>x.jenis==="html");
    const punyaSkrip=s.berkas.some(x=>x.jenis==="js");
    const punyaGaya=s.berkas.some(x=>x.jenis==="css");
    const intiLengkap=punyaHalaman && (punyaSkrip || punyaGaya);
    return {...s,status:intiLengkap?"lengkap":"terdeteksi",jumlah:s.berkas.length,ekstensi:[...ekstensi].sort()};
  });
  return sistem.sort((a,b)=>a.nama.localeCompare(b.nama,"id"));
}
function periksaIntegritas(berkas,sistem) {
  const hasil=[];
  const wajib=["halaman/index.html","mesin.js","autentikasi_reic.js","integrasi_akun_reic.js","indeks_repositori.json"];
  for(const jalur of wajib) {
    const ada=berkas.some(x=>x.jalur===KONFIGURASI.akar+jalur);
    hasil.push({nama:"Berkas inti "+jalur,ok:ada,tingkat:ada?"lulus":"gagal",uraian:ada?"Berkas ditemukan pada cabang sumber.":"Berkas inti tidak ditemukan."});
  }
  const kosong=berkas.filter(x=>x.ukuran===0);
  hasil.push({nama:"Pemeriksaan ukuran berkas",ok:kosong.length===0,tingkat:kosong.length?"peringatan":"lulus",uraian:kosong.length?kosong.length+" berkas memiliki ukuran nol.":"Tidak ditemukan berkas berukuran nol pada inventaris."});
  const tanpaSha=berkas.filter(x=>!x.sha);
  hasil.push({nama:"Identitas versi berkas",ok:tanpaSha.length===0,tingkat:tanpaSha.length?"gagal":"lulus",uraian:tanpaSha.length?tanpaSha.length+" berkas tidak memiliki SHA.":"Semua berkas memiliki identitas SHA dari Git."});
  hasil.push({nama:"Pengelompokan sistem",ok:sistem.length>0,tingkat:sistem.length?"lulus":"gagal",uraian:sistem.length+" kelompok sistem terdeteksi dari jalur berkas."});
  return hasil;
}
function gambar() {
  const cari=(elemen("cari_sistem").value||"").toLowerCase();
  const status=elemen("filter_status").value;
  const kategori=elemen("filter_kategori").value;
  const daftar=keadaan.sistem.filter(s=>(!cari || s.nama.toLowerCase().includes(cari) || s.berkas.some(b=>b.jalur.toLowerCase().includes(cari))) && (!status || s.status===status) && (!kategori || s.kategori===kategori));
  elemen("daftar_sistem").innerHTML=daftar.length?daftar.map(s=>`<article class="kartu"><div class="kartu_atas"><h3>${aman(s.nama)}</h3><span class="lencana ${s.status}">${s.status==="lengkap"?"BERKAS LENGKAP":"TERDETEKSI"}</span></div><p>${s.jumlah} berkas · ${aman(s.ekstensi.join(", ")||"tanpa ekstensi")}</p><code>${aman(s.berkas[0]?.jalur||"")}</code></article>`).join(""):'<div class="kosong">Tidak ada sistem yang sesuai dengan penyaring.</div>';
  elemen("hasil_validasi").innerHTML=keadaan.validasi.map(v=>`<div class="butir_validasi"><span>${v.ok?"✓":"!"}</span><span><b>${aman(v.nama)}</b><br>${aman(v.uraian)}</span><span class="hasil ${v.tingkat}">${v.tingkat.toUpperCase()}</span></div>`).join("");
}
function perbaruiRingkasan() {
  elemen("jumlah_berkas").textContent=keadaan.berkas.length.toLocaleString("id-ID");
  elemen("jumlah_sistem").textContent=keadaan.sistem.length.toLocaleString("id-ID");
  elemen("jumlah_lengkap").textContent=keadaan.sistem.filter(x=>x.status==="lengkap").length.toLocaleString("id-ID");
  elemen("jumlah_masalah").textContent=keadaan.validasi.filter(x=>!x.ok).length.toLocaleString("id-ID");
  elemen("waktu_pemeriksaan").textContent="Pemeriksaan: "+new Date(keadaan.waktu).toLocaleString("id-ID");
  elemen("unduh_inventaris").disabled=!keadaan.berkas.length;
}
async function bangunInventaris() {
  const tombol=elemen("jalankan_pemindaian");
  keadaan.berkas=[];keadaan.sistem=[];keadaan.validasi=[];
  tombol.disabled=true;tombol.textContent="Memindai repositori…";
  tulisStatus("Mengambil data repositori","#1769b2");
  try {
    keadaan.berkas=await ambilPohon();
    keadaan.sistem=susunSistem(keadaan.berkas);
    keadaan.validasi=periksaIntegritas(keadaan.berkas,keadaan.sistem);
    keadaan.waktu=new Date().toISOString();
    perbaruiRingkasan();gambar();
    tulisStatus("Inventaris berhasil disusun","#197344");
  } catch(galat) {
    tulisStatus("Pemindaian gagal","#b23a2b");
    elemen("hasil_validasi").innerHTML='<div class="butir_validasi"><b>Gagal memindai:</b> '+aman(galat.message)+'</div>';
  } finally {
    tombol.disabled=false;tombol.textContent="Jalankan pembangunan dan pemindaian";
  }
}
function unduhData() {
  const data={nama_sistem:"Pembangun Otomatis PlanetBintang",repositori:KONFIGURASI.repositori,cabang:KONFIGURASI.cabang,akar:KONFIGURASI.akar,waktu_pemindaian:keadaan.waktu,status_layanan_backend:keadaan.layanan,ringkasan:{jumlah_berkas:keadaan.berkas.length,jumlah_kelompok:keadaan.sistem.length,jumlah_lengkap:keadaan.sistem.filter(x=>x.status==="lengkap").length,jumlah_masalah:keadaan.validasi.filter(x=>!x.ok).length},sistem:keadaan.sistem.map(s=>({nama:s.nama,kategori:s.kategori,status:s.status,jumlah_berkas:s.jumlah,berkas:s.berkas.map(b=>({jalur:b.jalur,sha:b.sha,ukuran:b.ukuran}))})),validasi:keadaan.validasi,catatan_sesi:bacaCatatan()};
  const alamat=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));
  const tautan=document.createElement("a");tautan.href=alamat;tautan.download="daftar_data_pembangunan_planetbintang.json";tautan.click();URL.revokeObjectURL(alamat);
}
async function periksaBackend() {
  const tombol=elemen("periksa_layanan");tombol.disabled=true;
  try {
    const jawaban=await fetch(KONFIGURASI.kesehatan,{headers:{Accept:"application/json"},cache:"no-store"});
    if(!jawaban.ok) throw new Error("Respons layanan "+jawaban.status);
    const data=await jawaban.json();
    keadaan.layanan="aktif";
    tulisStatus("Layanan backend aktif","#197344");
    keadaan.validasi.push({nama:"Kesehatan backend REIC",ok:true,tingkat:"lulus",uraian:"Endpoint kesehatan merespons. "+JSON.stringify(data).slice(0,180)});
  } catch(galat) {
    keadaan.layanan="belum_tersambung";
    tulisStatus("Backend belum tersambung","#a45b16");
    keadaan.validasi.push({nama:"Kesehatan backend REIC",ok:false,tingkat:"peringatan",uraian:"Endpoint "+KONFIGURASI.kesehatan+" belum dapat diverifikasi: "+galat.message});
  } finally {
    if(keadaan.waktu){perbaruiRingkasan();gambar();}
    tombol.disabled=false;
  }
}

const KUNCI_SESI="planetbintang_pembangun_sesi_v1";
const KUNCI_CATATAN="planetbintang_pembangun_catatan_v1";
const JEDA_SESI=30*60*1000;
let pengaturSesi=null, pengaturHitung=null, sedangMemindai=false;
function bacaSesi(){try{return JSON.parse(localStorage.getItem(KUNCI_SESI)||"null")}catch{return null}}
function bacaCatatan(){try{return JSON.parse(localStorage.getItem(KUNCI_CATATAN)||"[]")}catch{return []}}
function simpanCatatan(catatan){const semua=bacaCatatan();semua.unshift(catatan);localStorage.setItem(KUNCI_CATATAN,JSON.stringify(semua.slice(0,50)));gambarSesi()}

let pekerjaanServerTerakhir=null;
function tokenREIC(){try{return JSON.parse(sessionStorage.getItem("reic_sesi_pengguna")||"null")?.token||""}catch{return ""}}
async function apiREIC(jalur,metode="GET",isi){
 const token=tokenREIC();if(!token)throw new Error("Masuk ke akun REIC terlebih dahulu.");
 const jawaban=await fetch(KONFIGURASI.api+jalur,{method:metode,headers:{"Accept":"application/json","Content-Type":"application/json","Authorization":"Bearer "+token},credentials:"same-origin",...(isi?{body:JSON.stringify(isi)}:{})});
 const data=await jawaban.json().catch(()=>({}));
 if(!jawaban.ok)throw new Error(data.pesan||"Layanan REIC mengembalikan status "+jawaban.status);
 return data;
}
async function simpanDokumentasiPusat(catatan){
 try{return await apiREIC("/dokumentasi/sesi","POST",{repo:"planetbintang/planetbintang.putihbiru",cabang:"io",status:catatan.status,ringkasan:catatan.ringkasan,validasi:catatan.validasi||[]})}
 catch(galat){elemen("status_sesi").textContent="Catatan lokal tersimpan; pusat: "+galat.message;return null}
}
async function buatPekerjaanServer(){
 const tombol=elemen("buat_pekerjaan_server");tombol.disabled=true;
 try{const data=await apiREIC("/pembangunan/pemindaian","POST",{});pekerjaanServerTerakhir=data.id;elemen("status_pekerjaan_server").textContent="Pekerjaan dibuat: "+data.id;elemen("hentikan_pekerjaan_server").disabled=false;await muatPekerjaanServer()}
 catch(e){elemen("status_pekerjaan_server").textContent=e.message}
 finally{tombol.disabled=false}
}
async function muatPekerjaanServer(){
 try{const data=await apiREIC("/pembangunan");elemen("daftar_pekerjaan_server").innerHTML=(data.pekerjaan||[]).map(p=>'<article class="catatan_sesi"><b>'+aman(p.jenis)+'</b><span>'+aman(p.status)+'</span><small>'+aman(p.id)+' · '+aman(p.dibuat_pada||"")+'</small></article>').join("")||"<p>Belum ada pekerjaan pada server.</p>";if(pekerjaanServerTerakhir){const p=(data.pekerjaan||[]).find(x=>x.id===pekerjaanServerTerakhir);if(p){elemen("status_pekerjaan_server").textContent="Pekerjaan terakhir: "+p.status;elemen("hentikan_pekerjaan_server").disabled=["selesai","gagal","dihentikan"].includes(p.status)}}}
 catch(e){elemen("status_pekerjaan_server").textContent=e.message}
}
async function hentikanPekerjaanServer(){
 if(!pekerjaanServerTerakhir)return;
 try{const data=await apiREIC("/pembangunan/"+encodeURIComponent(pekerjaanServerTerakhir)+"/hentikan","POST",{});elemen("status_pekerjaan_server").textContent="Status pekerjaan: "+data.status;await muatPekerjaanServer()}
 catch(e){elemen("status_pekerjaan_server").textContent=e.message}
}

function gambarSesi(){
 const sesi=bacaSesi(), catatan=bacaCatatan(), aktif=!!(sesi&&sesi.aktif);
 elemen("keadaan_sesi").textContent=aktif?"Berjalan":"Tidak aktif";
 elemen("status_sesi").textContent=aktif?"Pemeriksaan berkala dijadwalkan":"Sesi dihentikan";
 elemen("mulai_sesi").disabled=aktif;elemen("hentikan_sesi").disabled=!aktif;
 elemen("jumlah_catatan").textContent=catatan.length.toLocaleString("id-ID");
 elemen("riwayat_sesi").innerHTML=catatan.length?catatan.slice(0,8).map(x=>'<article class="catatan_sesi"><b>'+aman(new Date(x.waktu).toLocaleString("id-ID"))+'</b><span>'+aman(x.status)+'</span><small>'+aman(x.ringkasan)+'</small></article>').join(""):'<p>Belum ada catatan sesi.</p>';
}
function hitungMundur(){
 const sesi=bacaSesi();if(!sesi?.aktif){elemen("hitung_mundur").textContent="—";return}
 const sisa=Math.max(0,sesi.berikutnya-Date.now()), menit=Math.floor(sisa/60000), detik=Math.floor((sisa%60000)/1000);
 elemen("hitung_mundur").textContent=menit+" menit "+String(detik).padStart(2,"0")+" detik";
}
async function jalankanSiklusSesi(){
 if(sedangMemindai)return;
 sedangMemindai=true;
 try{
  await bangunInventaris();
  const sukses=keadaan.berkas.length>0;
  const catatan={waktu:new Date().toISOString(),status:sukses?"Inventaris berhasil dicatat":"Pemindaian belum menghasilkan data",ringkasan:keadaan.berkas.length+" berkas · "+keadaan.sistem.length+" kelompok · "+keadaan.validasi.filter(x=>!x.ok).length+" temuan",cabang:KONFIGURASI.cabang,repo:KONFIGURASI.repositori,berkas:keadaan.berkas.length,sistem:keadaan.sistem.length,validasi:keadaan.validasi};simpanCatatan(catatan);await simpanDokumentasiPusat(catatan);
 }catch(galat){simpanCatatan({waktu:new Date().toISOString(),status:"Pemindaian gagal",ringkasan:galat.message})}
 finally{sedangMemindai=false}
}
function jadwalkanSesi(){
 clearTimeout(pengaturSesi);clearInterval(pengaturHitung);
 const sesi=bacaSesi();if(!sesi?.aktif)return;
 const jeda=Math.max(0,sesi.berikutnya-Date.now());
 pengaturSesi=setTimeout(async()=>{
  await jalankanSiklusSesi();
  const terbaru=bacaSesi();
  if(terbaru?.aktif){terbaru.berikutnya=Date.now()+JEDA_SESI;localStorage.setItem(KUNCI_SESI,JSON.stringify(terbaru));jadwalkanSesi()}
 },jeda);
 pengaturHitung=setInterval(hitungMundur,1000);hitungMundur();gambarSesi();
}
function mulaiSesi(){
 const sesi={aktif:true,dimulai:new Date().toISOString(),berikutnya:Date.now()+JEDA_SESI};
 localStorage.setItem(KUNCI_SESI,JSON.stringify(sesi));gambarSesi();jadwalkanSesi();
 simpanCatatan({waktu:new Date().toISOString(),status:"Sesi dimulai",ringkasan:"Pemindaian otomatis pertama dijadwalkan dalam 30 menit."});
}
function hentikanSesi(){
 const sesi=bacaSesi()||{};sesi.aktif=false;sesi.dihentikan=new Date().toISOString();localStorage.setItem(KUNCI_SESI,JSON.stringify(sesi));
 clearTimeout(pengaturSesi);clearInterval(pengaturHitung);gambarSesi();hitungMundur();
 simpanCatatan({waktu:new Date().toISOString(),status:"Sesi dihentikan",ringkasan:"Tidak ada pemindaian berkala berikutnya sampai sesi dimulai kembali."});
}

elemen("buat_pekerjaan_server").addEventListener("click",buatPekerjaanServer);
elemen("muat_pekerjaan_server").addEventListener("click",muatPekerjaanServer);
elemen("hentikan_pekerjaan_server").addEventListener("click",hentikanPekerjaanServer);
elemen("mulai_sesi").addEventListener("click",mulaiSesi);
elemen("hentikan_sesi").addEventListener("click",hentikanSesi);
elemen("jalankan_pemindaian").addEventListener("click",bangunInventaris);
elemen("unduh_inventaris").addEventListener("click",unduhData);
elemen("periksa_layanan").addEventListener("click",periksaBackend);
["cari_sistem","filter_status","filter_kategori"].forEach(id=>elemen(id).addEventListener(id==="cari_sistem"?"input":"change",gambar));
gambarSesi();
if(bacaSesi()?.aktif) jadwalkanSesi();
bangunInventaris();
})();