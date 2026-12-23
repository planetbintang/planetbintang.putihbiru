(()=>{"use strict";
const q=new URLSearchParams(location.search),berkas=q.get("halaman");
if(!berkas)return;
const $=id=>document.getElementById(id),wadah=$("konten_sistem");
const api="https://api.github.com/repos/planetbintang/planetbintang.putihbiru";
const aman=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const daftar=["ringkasan","data","aktivitas","pengelolaan","panduan"];
let rincian=null,muatan=null;
const kelompokMenu={
"Dasbor dan halaman utama":"Beranda",
"Masalah, permintaan penggabungan, dan diskusi":"Masalah",
"Berkas, kode, cabang, dan riwayat":"Kode",
"Dokumentasi dan pengetahuan":"Wiki dan Dokumentasi",
"Keamanan dan perlindungan":"Keamanan",
"Repositori dan pengelolaan":"Repositori",
"Wawasan dan analitik":"Wawasan",
"Pengaturan dan identitas":"Pengaturan"
};
function daftarHtml(a){return (Array.isArray(a)?a:[a]).filter(Boolean).map(x=>"<li>"+aman(x)+"</li>").join("")}
function tabel(judul,isi){return '<section class="panel_data"><h2>'+aman(judul)+'</h2><div class="daftar">'+isi+'</div></section>'}
function baris(judul,isi,tag="Tersedia"){return '<div class="baris_data"><span><b>'+aman(judul)+'</b><br><small>'+aman(isi)+'</small></span><span class="tag">'+aman(tag)+'</span></div>'}
function kartu(a,b,c){return '<article class="kartu"><small>'+aman(a)+'</small><strong>'+aman(b)+'</strong><p>'+aman(c)+'</p></article>'}
function ringkasan(){
 wadah.innerHTML='<div class="grid_ringkas">'+kartu("Kelompok sistem",rincian.kelompok,"Kategori tampilan") + kartu("Status halaman",rincian.status||"Terpetakan","Sumber berkas "+rincian.berkas)+kartu("Pengelola", "planetbintang.putihbiru","Cabang io · sumber terpusat")+'</div>'+
 tabel("Tujuan halaman",baris("Ruang lingkup",rincian.tujuan,"Terpetakan"))+
 tabel("Tata letak dan posisi",baris("Susunan antarmuka",rincian.tata_letak,"Spesifikasi"))+
 tabel("Komponen antarmuka",'<ul class="pb320_daftar">'+daftarHtml(rincian.komponen)+'</ul>')+
 tabel("Fungsi sistem",'<ul class="pb320_daftar">'+daftarHtml(rincian.fungsi)+'</ul>')+
 tabel("Interaksi pengguna",'<ul class="pb320_daftar">'+daftarHtml(rincian.interaksi)+'</ul>')+
 '<div class="aksi"><button class="tombol primer" id="pb320_muat" type="button">Muat data layanan</button><button class="tombol" id="pb320_kelola" type="button">Buka pengelolaan</button><button class="tombol" id="pb320_sal_in" type="button">Salin alamat halaman</button></div>'+
 '<p class="hasil">Antarmuka dan navigasi dikelola oleh PlanetBintang. Operasi yang menulis ke GitHub memerlukan layanan backend terautentikasi; formulir lokal tidak mengubah repositori.</p>';
 $("pb320_muat").addEventListener("click",()=>render("data"));
 $("pb320_kelola").addEventListener("click",()=>render("pengelolaan"));
 $("pb320_sal_in").addEventListener("click",()=>navigator.clipboard?.writeText(location.href).then(()=>status("ALAMAT DISALIN")).catch(()=>status("PENYALINAN TIDAK TERSEDIA")));
}
function status(teks){const el=$("status_sistem");if(el)el.textContent=teks}
async function ambil(url){const r=await fetch(url,{headers:{Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"},cache:"no-store"});if(!r.ok)throw Error("Sumber data menjawab "+r.status);return r.json()}
function endpoint(){
 const g=rincian.kelompok.toLowerCase(),judul=rincian.judul.toLowerCase();
 if(g.includes("masalah")){if(judul.includes("permintaan")||judul.includes("penggabungan"))return api+"/pulls?state=all&per_page=50";if(judul.includes("diskusi"))return api+"/events?per_page=30";return api+"/issues?state=all&per_page=50";}
 if(g.includes("berkas")||g.includes("kode")||g.includes("cabang"))return api+"/git/trees/io?recursive=1";
 if(g.includes("dokumentasi"))return api+"/contents/dokumentasi?ref=io";
 if(g.includes("keamanan"))return api+"/contents?ref=io";
 if(g.includes("wawasan"))return api+"/commits?per_page=30";
 if(g.includes("repositori")){if(judul.includes("rilis"))return api+"/releases?per_page=30";if(judul.includes("berkas")||judul.includes("direktori")||judul.includes("cabang")||judul.includes("tag")||judul.includes("komit"))return api+"/git/trees/io?recursive=1";return api;}
 if(g.includes("pengaturan"))return api;
 return api+"/events?per_page=30";
}
function daftarData(data){
 let a=Array.isArray(data)?data:(data.tree||data.workflows||[data]);
 if(data.tree)a=a.filter(x=>x.type==="blob"&&(/\.md$/i.test(x.path)||/\.html?$/i.test(x.path)||/\.json$/i.test(x.path))).slice(0,100);
 if(!a.length)return '<div class="kosong">Belum ada data yang dapat ditampilkan dari sumber publik.</div>';
 return a.map(x=>{
  const nama=x.name||x.title||x.path||x.full_name||x.sha||"Data PlanetBintang";
  const uraian=x.description||x.commit?.message||x.type||x.state||x.path||"Data tersedia";
  const waktu=x.updated_at||x.created_at||x.commit?.author?.date;
  const label=x.state||x.visibility||(waktu?new Date(waktu).toLocaleDateString("id-ID"):"Tersedia");
  return baris(nama,String(uraian).split("\n")[0].slice(0,150),label);
 }).join("");
}
async function dataLayanan(){
 wadah.innerHTML='<div class="memuat" role="status">Menghubungkan ke sumber data PlanetBintang…</div>';status("MEMUAT DATA");
 try{muatan=await ambil(endpoint());const arr=Array.isArray(muatan)?muatan:(muatan.tree||muatan.workflows||[muatan]);wadah.innerHTML='<div class="grid_ringkas">'+kartu("Hasil diterima",arr.length,"Sumber data repositori") + kartu("Cabang aktif","io","Cabang kerja PlanetBintang")+kartu("Halaman",rincian.judul,"Ruang kerja aktif")+'</div>'+tabel("Data layanan aktual",daftarData(muatan))+'<div class="aksi"><button class="tombol" id="pb320_ulang">Muat ulang</button><button class="tombol" id="pb320_ekspor">Ekspor data JSON</button></div>';status("DATA DITERIMA");$("pb320_ulang").onclick=dataLayanan;$("pb320_ekspor").onclick=()=>unduh("data_"+berkas.replace(/\.html?$/i,"")+".json",JSON.stringify(muatan,null,2));}
 catch(e){wadah.innerHTML=tabel("Data layanan",baris("Data tidak dapat dimuat",e.message,"Terbatas"))+'<p class="hasil">Data privat dan tindakan tulis tidak dibuka melalui akses publik. Tidak ada data yang direkayasa.</p>';status("DATA TERBATAS")}
}
async function aktivitas(){
 wadah.innerHTML='<div class="memuat">Memuat aktivitas repositori…</div>';
 try{const a=await ambil(api+"/commits?per_page=20");wadah.innerHTML=tabel("Aktivitas dan perubahan",daftarData(a));status("AKTIVITAS DIMUAT")}
 catch(e){wadah.innerHTML=tabel("Aktivitas",baris("Riwayat belum tersedia",e.message,"Terbatas"));status("AKTIVITAS TERBATAS")}
}
function kelola(){
 const key="pb320_rancangan_"+berkas;let simpan=[];try{simpan=JSON.parse(localStorage.getItem(key)||"[]")}catch{}
 wadah.innerHTML=tabel("Pengelolaan "+rincian.judul,'<form id="pb320_form" class="formulir"><label>Nama entri<input name="nama" required></label><label>Status<select name="status"><option>Rancangan</option><option>Dalam peninjauan</option><option>Selesai</option></select></label><label class="lebar">Keterangan<textarea name="keterangan" required></textarea></label><div class="lebar"><button class="tombol primer" type="submit">Simpan rancangan lokal</button></div></form><div class="hasil" id="pb320_status">Rancangan disimpan pada perangkat ini, bukan ke repositori.</div>')+tabel("Rancangan tersimpan",simpan.length?simpan.map(x=>baris(x.nama,x.keterangan,x.status)).join(""):'<div class="kosong">Belum ada rancangan tersimpan.</div>');
 $("pb320_form").addEventListener("submit",e=>{e.preventDefault();const x=Object.fromEntries(new FormData(e.currentTarget));simpan.push({...x,waktu:new Date().toISOString()});try{localStorage.setItem(key,JSON.stringify(simpan));kelola();status("RANCANGAN TERSIMPAN")}catch{$("pb320_status").textContent="Penyimpanan lokal tidak tersedia."}});
}
function panduan(){wadah.innerHTML=tabel("Pedoman pengoperasian",baris("Sumber kebenaran","Berkas peta rincian dan kode pada repositori planetbintang.putihbiru","Internal")+baris("Cabang kerja","io","Aktif")+baris("Hak akses","Akses baca publik; perubahan memerlukan autentikasi dan izin","Dilindungi")+baris("Keutuhan data","Status layanan berasal dari respons sumber; data yang tidak tersedia tidak direka","Diperiksa")+baris("Penyimpanan","Rancangan lokal tersimpan pada perangkat dan tidak dikirim otomatis","Lokal"))+tabel("Fungsi halaman",'<ul class="pb320_daftar">'+daftarHtml(rincian.fungsi)+'</ul>')}
function render(k){if(k==="ringkasan")ringkasan();else if(k==="data")dataLayanan();else if(k==="aktivitas")aktivitas();else if(k==="pengelolaan")kelola();else panduan()}
function unduh(nama,isi){const u=URL.createObjectURL(new Blob([isi],{type:"application/json"}));const a=document.createElement("a");a.href=u;a.download=nama;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
async function mulai(){try{const r=await fetch("../github_mandiri/rincian_tampilan_antarmuka.json",{cache:"no-store"});if(!r.ok)throw Error("Peta 320 tampilan tidak tersedia");const d=await r.json();rincian=(d.tampilan||[]).find(x=>x.berkas===berkas);if(!rincian)throw Error("Tampilan tidak ditemukan pada peta sistem");document.title=rincian.judul+" · Sistem PlanetBintang";$("judul").textContent=rincian.judul;$("jalur_menu").textContent=kelompokMenu[rincian.kelompok]||"Sistem";$("jejak_fitur").textContent=rincian.judul;$("uraian").textContent=rincian.tujuan;status("320 TAMPILAN TERHUBUNG");render("ringkasan");const nav=$("tab_sistem");nav.addEventListener("click",e=>{const b=e.target.closest("[data_tab]");if(!b)return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();const k=b.getAttribute("data_tab");nav.querySelectorAll("[data_tab]").forEach(x=>{const aktif=x===b;x.classList.toggle("aktif",aktif);x.setAttribute("aria-selected",String(aktif))});render(k)},true);}
catch(e){wadah.innerHTML=tabel("Peta 320 tampilan",baris("Gagal memuat rincian",e.message,"Periksa sumber"));status("PETA TIDAK TERSEDIA")}}
mulai();
})();