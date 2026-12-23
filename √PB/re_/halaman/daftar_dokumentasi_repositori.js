/* Indeks keseluruhan dokumentasi dan halaman sistem PlanetBintang. */
(()=>{"use strict";
const wadah=document.getElementById("daftar_dokumen_repositori");
const cari=document.getElementById("cari_dokumen");
const jumlah=document.getElementById("jumlah_dokumen");
const wadahInti=document.getElementById("daftar_dokumen_inti");
const jumlahInti=document.getElementById("jumlah_dokumentasi_inti");
const saring=document.getElementById("filter_kategori_dokumen");
if(!wadah)return;
const akar="https://api.github.com/repos/planetbintang/planetbintang.putihbiru";
const aman=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const judul=p=>p.split("/").pop().replace(/\.(html?|md)$/i,"").replace(/[_-]+/g," ").replace(/\b\p{L}/gu,c=>c.toLocaleUpperCase("id"));
function kategori(p){
 const q=p.toLowerCase(),bagian=p.split("/");
 if(q==="readme.md"||q.endsWith("/readme.md"))return "Petunjuk Utama";
 if(q.startsWith("dokumentasi/"))return bagian.length>2?"Dokumentasi "+bagian[1].replace(/[_-]+/g," "):"Dokumentasi Utama";
 if(q.startsWith("arsip_dokumentasi/"))return "Arsip Dokumentasi";
 if(q.startsWith("√pb/re_/halaman/"))return "Halaman Sistem";
 if(q.startsWith("√pb/re_/data/"))return "Data Sistem";
 if(q.startsWith("√pb/re_/daftar/"))return "Daftar dan Navigasi";
 if(q.startsWith("√pb/re_/pebe/"))return "Repositori PEBE";
 if(q.startsWith("√pb/re_/github_mandiri/"))return "Pengelolaan GitHub";
 if(q.startsWith("√pb/re_/"))return "Dokumentasi √PB";
 if(q.startsWith("re_/layanan/"))return "Panduan Layanan";
 if(q.startsWith("re_/"))return "Dokumentasi Runtime";
 if(q.startsWith("√/"))return "Protokol dan Domain";
 if(q.startsWith("planetbintang/"))return "Identitas PlanetBintang";
 return "Halaman Utama";
}
let dokumen=[];
function isiKategori(){
 if(!saring)return;
 const pilihan=[...new Set(dokumen.map(x=>x.kategori))].sort((a,b)=>a.localeCompare(b,"id"));
 saring.innerHTML='<option value="">Semua kategori</option>'+pilihan.map(x=>'<option value="'+aman(x)+'">'+aman(x)+'</option>').join("");
}
function gambar(){
 const q=(cari?.value||"").trim().toLocaleLowerCase("id"),k=saring?.value||"";
 const sesuai=dokumen.filter(x=>(!k||x.kategori===k)&&(!q||(x.judul+" "+x.path+" "+x.kategori).toLocaleLowerCase("id").includes(q)));
 const inti=x=>/(protokol|ekstensi|sistem.?inti|pb.?core|pb.?protocol|pebe|aeea|ieje|reic|runtime|root.?bus|bus.?sistem|routing|perutean|\\.nz|\\.ae|\\.ea)/i.test(x.path+" "+x.judul);
 const prioritas=sesuai.filter(inti);
 const umum=sesuai.filter(x=>!inti(x));
 const kartu=x=>'<a href="./'+x.path.split("/").map(encodeURIComponent).join("/")+'"><b>'+aman(x.judul)+'</b><span>'+aman(x.kategori)+' · '+aman(x.path)+'</span></a>';
 if(jumlah)jumlah.textContent=sesuai.length.toLocaleString("id-ID")+" dari "+dokumen.length.toLocaleString("id-ID")+" dokumen dan halaman";
 if(jumlahInti)jumlahInti.textContent=prioritas.length.toLocaleString("id-ID")+" dokumen prioritas";
 if(wadahInti)wadahInti.innerHTML=prioritas.length?prioritas.map(kartu).join(""):'<div class="kosong">Tidak ada dokumen inti yang cocok dengan pencarian dan kategori.</div>';
 wadah.innerHTML=umum.length?umum.map(kartu).join(""):'<div class="kosong">Tidak ada dokumentasi lainnya yang sesuai dengan pencarian dan kategori.</div>';
}
async function mulai(){
 try{
  const r=await fetch(akar+"/git/trees/io?recursive=1",{headers:{Accept:"application/vnd.github+json"}});
  if(!r.ok)throw Error("HTTP "+r.status);
  const d=await r.json();
  if(d.truncated)throw Error("Indeks GitHub terpotong; kelengkapan daftar tidak dapat dipastikan.");
  dokumen=(d.tree||[]).filter(x=>x.type==="blob"&&/\.(html?|md)$/i.test(x.path)).map(x=>({path:x.path,judul:judul(x.path),kategori:kategori(x.path)})).sort((a,b)=>a.kategori.localeCompare(b.kategori,"id")||a.judul.localeCompare(b.judul,"id")||a.path.localeCompare(b.path,"id"));
  isiKategori();gambar();
 }catch(e){
  wadah.innerHTML='<div class="kosong">Indeks keseluruhan belum dapat dimuat. Periksa koneksi GitHub dan akses repositori.</div>';
  if(jumlah)jumlah.textContent="Sumber belum terhubung";
 }
}
cari?.addEventListener("input",gambar);
saring?.addEventListener("change",gambar);
mulai();
})();