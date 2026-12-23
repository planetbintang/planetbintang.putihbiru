/* Indeks dokumentasi lintas direktori PlanetBintang. */
(()=>{"use strict";
const wadah=document.getElementById("daftar_dokumen_repositori");
const cari=document.getElementById("cari_dokumen");
const jumlah=document.getElementById("jumlah_dokumen");
if(!wadah)return;
const akar="https://api.github.com/repos/planetbintang/planetbintang.putihbiru";
const aman=s=>String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const judul=s=>s.split("/").pop().replace(/\.html?$/i,"").replace(/\.md$/i,"").replace(/[_-]+/g," ").replace(/\b\p{L}/gu,c=>c.toLocaleUpperCase("id"));
const kategori=p=>{
 const bagian=p.split("/");
 if(p.startsWith("dokumentasi/"))return bagian.length>2?bagian[1].replace(/[_-]+/g," ").replace(/\b\p{L}/gu,c=>c.toLocaleUpperCase("id")):"Dokumentasi Utama";
 if(p.startsWith("arsip_dokumentasi/"))return "Arsip Dokumentasi";
 if(/(^|\/)wiki(\/|$)/i.test(p)||/wiki/i.test(bagian[bagian.length-1]))return "Dokumentasi Wiki";
 if(/panduan/i.test(bagian[bagian.length-1])||p.startsWith("re_/layanan/"))return "Panduan Sistem";
 if(/(pedoman|kebijakan|lisensi)/i.test(bagian[bagian.length-1]))return "Pedoman dan Kebijakan";
 if(p.startsWith("√PB/re_/halaman/"))return "Dokumentasi Repositori";
 if(p.startsWith("√PB/re_/daftar/")||p.startsWith("√PB/re_/data/"))return "Dokumentasi Data dan Daftar";
 if(p.startsWith("√PB/re_/pebe/"))return "Dokumentasi PEBE";
 if(p.startsWith("√PB/re_/"))return "Dokumentasi √PB";
 if(p==="README.md"||p.endsWith("/README.md"))return "Petunjuk dan Berkas Pengantar";
 return "Dokumentasi Lintas Sistem";
};
const termasuk=p=>{
 const nama=p.split("/").pop();
 return /\.(html?|md)$/i.test(p)&&(
  p.startsWith("dokumentasi/")||
  p.startsWith("arsip_dokumentasi/")||
  /(^|\/)(dokumentasi|panduan|wiki|arsip_dokumentasi)(\/|$)/i.test(p)||
  /^(README\.md|DOKUMENTASI_.*|.*(dokumentasi|panduan|wiki|pedoman|kebijakan|lisensi|arsitektur|protokol|standar|petunjuk|manual|spesifikasi|catatan_perubahan|rincian_sistem|struktur_sistem).*)$/i.test(nama)
 );
};
let dokumen=[];
function gambar(){
 const q=(cari?.value||"").trim().toLocaleLowerCase("id");
 const hasil=dokumen.filter(x=>(x.judul+" "+x.path+" "+x.kategori).toLocaleLowerCase("id").includes(q));
 jumlah.textContent=hasil.length+" dari "+dokumen.length+" dokumen";
 wadah.innerHTML=hasil.length?hasil.map(x=>'<a href="./'+x.path.split("/").map(encodeURIComponent).join("/")+'"><b>'+aman(x.judul)+'</b><span>'+aman(x.kategori)+' · '+aman(x.path)+'</span></a>').join(""):'<div class="kosong">Dokumen tidak ditemukan. Ubah kata kunci pencarian.</div>';
}
async function mulai(){
 try{
  const r=await fetch(akar+"/git/trees/io?recursive=1",{headers:{Accept:"application/vnd.github+json"}});
  if(!r.ok)throw Error("HTTP "+r.status);
  const d=await r.json();
  if(d.truncated)throw Error("Indeks GitHub terpotong; daftar lengkap tidak dapat dipastikan.");
  dokumen=(d.tree||[]).filter(x=>x.type==="blob"&&termasuk(x.path)).map(x=>({path:x.path,judul:judul(x.path),kategori:kategori(x.path)})).sort((a,b)=>a.kategori.localeCompare(b.kategori,"id")||a.judul.localeCompare(b.judul,"id")||a.path.localeCompare(b.path,"id"));
  gambar();
 }catch(e){
  wadah.innerHTML='<div class="kosong">Daftar dokumentasi belum dapat dimuat. Periksa koneksi GitHub atau buka folder dokumentasi repositori.</div>';
  jumlah.textContent="Sumber belum terhubung";
 }
}
cari?.addEventListener("input",gambar);
mulai();
})();