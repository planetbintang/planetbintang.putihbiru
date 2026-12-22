"use strict";
let data=[],hasil=[];
const daftar=document.getElementById("daftar"),cari=document.getElementById("cari"),akses=document.getElementById("akses");
const total=document.getElementById("total"),publik=document.getElementById("publik"),privat=document.getElementById("privat");
function aman(teks){return String(teks??"").replace(/[&<>"']/g,k=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[k]))}
function hitung(){total.textContent=data.length;publik.textContent=data.filter(x=>x.akses==="public").length;privat.textContent=data.filter(x=>x.akses==="private").length}
function gambar(){
 const kata=cari.value.trim().toLocaleLowerCase("id"),jenis=akses.value;
 hasil=data.filter(x=>(x.nama_penuh+" "+x.nama+" "+x.cabang_utama).toLocaleLowerCase("id").includes(kata)&&(!jenis||x.akses===jenis));
 hasil.sort((a,b)=>a.nama_penuh.localeCompare(b.nama_penuh,"id"));
 daftar.innerHTML=hasil.length?hasil.map(x=>{
  const tautan="repositori/"+encodeURIComponent(x.direktori_lokal)+"/informasi_repositori.json";
  const status=x.status_isi==="isi_lengkap_tersimpan"?"Isi lokal tersedia":"Metadata saja · isi belum diimpor";
  return '<article class="baris repo"><span class="nama_repo"><a href="'+tautan+'">'+aman(x.nama_penuh)+'</a><small>'+aman(x.nama)+'</small></span><span><i class="akses '+(x.akses==="public"?"terbuka":"terbatas")+'">'+(x.akses==="public"?"Publik":"Privat")+'</i></span><span>'+aman(x.cabang_utama||"Tidak diketahui")+'</span><span class="status">'+status+'</span></article>'
 }).join(""):'<div class="kosong">Tidak ada repositori yang sesuai dengan penyaringan.</div>';
 document.getElementById("jumlahHasil").textContent=hasil.length+" dari "+data.length+" repositori";
}
async function awal(){
 try{
  const jawaban=await fetch("inventaris_repositori.json",{cache:"no-cache"});if(!jawaban.ok)throw Error("Inventaris repositori tidak dapat dibaca.");
  data=await jawaban.json();if(!Array.isArray(data))throw Error("Struktur inventaris tidak sah.");
  hitung();gambar();
 }catch(galat){daftar.textContent=galat.message}
}
cari.addEventListener("input",gambar);akses.addEventListener("change",gambar);
document.getElementById("ekspor").addEventListener("click",()=>{
 const berkas=new Blob([JSON.stringify(hasil,null,2)],{type:"application/json;charset=utf-8"}),alamat=URL.createObjectURL(berkas),tautan=document.createElement("a");
 tautan.href=alamat;tautan.download="inventaris_repositori_tersaring.json";document.body.append(tautan);tautan.click();tautan.remove();URL.revokeObjectURL(alamat);
});
document.getElementById("impor").addEventListener("change",async peristiwa=>{
 const berkas=peristiwa.target.files?.[0];if(!berkas)return;
 try{const isiBerkas=JSON.parse(await berkas.text());if(!Array.isArray(isiBerkas)||isiBerkas.some(x=>!x.nama_penuh||!x.nama))throw Error("Berkas harus berisi daftar repositori yang sah.");
 data=isiBerkas;hitung();gambar();document.getElementById("statusImpor").textContent="Data impor aktif pada sesi ini. Gunakan Ekspor JSON untuk menyimpan hasilnya."; 
 }catch(galat){document.getElementById("statusImpor").textContent="Impor gagal: "+galat.message}
 peristiwa.target.value="";
});
document.getElementById("bersihkan").addEventListener("click",()=>{cari.value="";akses.value="";gambar()});
awal();
