/* Indeks keseluruhan dokumentasi dan halaman sistem PlanetBintang. */
(()=>{"use strict";
const wadah=document.getElementById("daftar_dokumen_repositori");
const cari=document.getElementById("cari_dokumen");
const jumlah=document.getElementById("jumlah_dokumen");
const wadahInti=document.getElementById("daftar_dokumen_inti");
const jumlahInti=document.getElementById("jumlah_dokumentasi_inti");
const wadahVektor=document.getElementById("daftar_dokumen_vektor");
const jumlahVektor=document.getElementById("jumlah_dokumentasi_vektor");
const wadahKelompok={
 arsitektur:document.getElementById("daftar_dokumen_arsitektur"),
 repositori:document.getElementById("daftar_dokumen_repositori_utama"),
 layanan:document.getElementById("daftar_dokumen_layanan"),
 tataKelola:document.getElementById("daftar_dokumen_tata_kelola"),
 data:document.getElementById("daftar_dokumen_data"),
 umum:document.getElementById("daftar_dokumen_umum")
};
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
 const dokumenVektor=new Set([
 "dokumentasi/bahasa_pbki_ekstensi_internal.html",
 "dokumentasi/mesin_pbki_dan_ekstensi_internal.html",
 "dokumentasi/sistem_situs_utama_io.html",
 "dokumentasi/fitur_situs_utama_io.html",
 "dokumentasi/keamanan_akses_integritas.html",
 "dokumentasi/api_monitoring_trafik.html",
 "dokumentasi/fitur_antarmuka_navigasi_aplikasi.html",
 "dokumentasi/integrasi_api_dan_pemantauan.html",
 "dokumentasi/lingkungan_kerja_l_dan_peramban.html",
 "dokumentasi/portal_repositori_github_pages.html",
 "dokumentasi/antarmuka_aplikasi_dan_navigasi.html",
 "dokumentasi/penyimpanan_data_dan_pengelolaan_berkas.html",
 "dokumentasi/sistem_domain_portal_com.html",
 "dokumentasi/keamanan_akses_dan_integritas.html",
 "dokumentasi/planetbintang_io/identitas_dan_ruang_lingkup_pb.html"
 ]);
 const kelompok=x=>{
  const t=(x.path+" "+x.judul).toLocaleLowerCase("id");
  if(dokumenVektor.has(x.path))return "vektor";
  if(/protokol|ekstensi|sistem.?inti|pb.?core|pb.?protocol|pebe|aeea|ieje|reic|root.?bus|bus.?sistem|routing|perutean|\.nz|\.ae|\.ea/.test(t))return "inti";
  if(/runtime|engine|arsitektur|komponen|framework|mesin|antarmuka|halaman_sistem|re_\/halaman/.test(t))return "arsitektur";
  if(/github|repositori|repository|cabang|commit|kode|publikasi|pages|pengembangan|git_mandiri/.test(t))return "repositori";
  if(/aplikasi|layanan|browser|peramban|pencarian|berita|produk|payment|pembayaran|domain|subdomain|website/.test(t))return "layanan";
  if(/keamanan|admin|administrasi|akun|identitas|akses|izin|lisensi|sertifikasi|pemantauan|trafik|audit|tata_kelola/.test(t))return "tataKelola";
  if(/data|penyimpanan|database|basis_data|arsip_data|log|catatan/.test(t))return "data";
  return "umum";
 };
 const kelompokTerpilih={vektor:[],inti:[],arsitektur:[],repositori:[],layanan:[],tataKelola:[],data:[],umum:[]};
 sesuai.forEach(x=>kelompokTerpilih[kelompok(x)].push(x));
 const kartu=x=>'<a href="./'+x.path.split("/").map(encodeURIComponent).join("/")+'"><b>'+aman(x.judul)+'</b><span>'+aman(x.kategori)+' · '+aman(x.path)+'</span></a>';
 if(jumlah)jumlah.textContent=sesuai.length.toLocaleString("id-ID")+" dari "+dokumen.length.toLocaleString("id-ID")+" dokumen dan halaman";
 if(jumlahVektor)jumlahVektor.textContent=kelompokTerpilih.vektor.length.toLocaleString("id-ID")+" dokumen bergambar vektor";
 if(wadahVektor)wadahVektor.innerHTML=kelompokTerpilih.vektor.length?kelompokTerpilih.vektor.map(kartu).join(""):'<div class="kosong">Tidak ada dokumen bergambar vektor yang cocok dengan pencarian dan kategori.</div>';
 if(jumlahInti)jumlahInti.textContent=kelompokTerpilih.inti.length.toLocaleString("id-ID")+" dokumen prioritas";
 if(wadahInti)wadahInti.innerHTML=kelompokTerpilih.inti.length?kelompokTerpilih.inti.map(kartu).join(""):'<div class="kosong">Tidak ada dokumen inti yang cocok dengan pencarian dan kategori.</div>';
 Object.entries(wadahKelompok).forEach(([nama,elemen])=>{
  if(!elemen)return;
  const daftar=kelompokTerpilih[nama]||[];
  elemen.innerHTML=daftar.length?daftar.map(kartu).join(""):'<div class="kosong">Belum ada dokumen pada kelompok ini.</div>';
 });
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