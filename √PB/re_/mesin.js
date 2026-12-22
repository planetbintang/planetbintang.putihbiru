"use strict";
const kelompok=[["navigasi_utama","Navigasi Utama"],["menu_repositori","Menu Repositori"],["pengaturan_repositori","Pengaturan Repositori"],["profil_pengguna","Profil Pengguna"],["pengaturan_akun","Pengaturan Akun"],["pengelolaan_kode","Pengelolaan Kode"],["pengelolaan_keamanan","Pengelolaan Keamanan"],["pengelolaan_integrasi","Pengelolaan Integrasi"],["dokumentasi","Dokumentasi"],["pemantauan_sistem","Pemantauan Sistem"],["pengelolaan_organisasi","Pengelolaan Organisasi"],["pengembangan_lanjutan","Pengembangan dan Pengaturan Lanjutan"],["pengelolaan_publikasi","Pengelolaan Publikasi"],["pengelolaan_akun_dan_akses","Pengelolaan Akun dan Akses"]].map(([folder,judul])=>({folder,judul}));
const wadah=document.getElementById("kelompok"),isi=document.getElementById("isi"),judul=document.getElementById("judul"),jumlah=document.getElementById("jumlah");
let aktif=null,berkasAktif=null,semua=[];
function aman(teks){return String(teks??"").replace(/[&<>"']/g,k=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[k]))}
function hitung(data){return data.reduce((total,item)=>total+1+(Array.isArray(item.submenu)?item.submenu.length:0),0)}
function gambarIsi(){
 if(!berkasAktif)return;
 const kata=(document.getElementById("cariMenu")?.value||"").trim().toLocaleLowerCase("id");
 const hasil=berkasAktif.items.filter(item=>[item.nama,...(item.submenu||[])].join(" ").toLocaleLowerCase("id").includes(kata));
 isi.innerHTML=hasil.length?hasil.map(item=>'<section class="folder"><header><span class="ikon_folder">√</span><span>'+aman(item.nama)+'</span><span class="jumlah_sub">'+(item.submenu||[]).length+' sub menu</span></header>'+(item.submenu?.length?'<ul>'+item.submenu.map(sub=>'<li>'+aman(sub)+'</li>').join("")+'</ul>':'<div class="kosong">Tidak memiliki sub menu.</div>')+'</section>').join(""):'<p class="kosong">Tidak ada menu yang cocok dengan pencarian.</p>';
 jumlah.textContent=hasil.reduce((n,item)=>n+1+(item.submenu||[]).length,0)+" butir ditampilkan · "+hitung(berkasAktif.items)+" seluruh butir";
}
function pilihTombol(tombol){document.querySelectorAll(".pilih").forEach(el=>el.classList.toggle("aktif",el===tombol))}
async function bukaKelompok(tombol,kel){
 pilihTombol(tombol);judul.textContent=kel.judul;isi.setAttribute("aria-live","polite");isi.textContent="Memuat daftar menu…";
 try{
  const jawaban=await fetch("daftar/"+kel.folder+"/daftar_menu.json",{cache:"no-cache"});
  if(!jawaban.ok)throw new Error("Berkas daftar "+kel.judul+" tidak ditemukan.");
  const data=await jawaban.json();
  if(!Array.isArray(data.items))throw new Error("Struktur daftar menu tidak sah.");
  aktif=kel;berkasAktif=data;
  isi.innerHTML='<label class="pencarian_menu" for="cariMenu">Cari dalam daftar ini<input id="cariMenu" type="search" placeholder="Ketik nama menu atau sub menu…" autocomplete="off"></label><div id="hasilMenu"></div>';
  const area=document.getElementById("hasilMenu");isi=area;
  document.getElementById("cariMenu").addEventListener("input",gambarIsi);
  gambarIsi();
 }catch(galat){isi.textContent=galat.message;jumlah.textContent="Daftar tidak dapat dimuat"}
}
kelompok.forEach((kel,indeks)=>{
 const tombol=document.createElement("button");tombol.type="button";tombol.className="pilih";tombol.textContent=kel.judul;tombol.setAttribute("aria-pressed","false");
 tombol.addEventListener("click",()=>bukaKelompok(tombol,kel));wadah.append(tombol);
});
const keterangan=document.createElement("p");keterangan.className="ringkasan";keterangan.textContent="Pilih salah satu dari 14 kelompok untuk membuka daftar menu dan sub menu.";wadah.after(keterangan);
if(wadah.firstElementChild)wadah.firstElementChild.click();
