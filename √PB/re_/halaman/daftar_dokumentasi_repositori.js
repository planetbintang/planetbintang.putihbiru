(()=>{"use strict";
const wadah=document.getElementById("daftar_dokumen_repositori");
const cari=document.getElementById("cari_dokumen");
const jumlah=document.getElementById("jumlah_dokumen");
if(!wadah)return;
const akar="https://api.github.com/repos/planetbintang/planetbintang.putihbiru";
const aman=s=>String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const judul=s=>s.split("/").pop().replace(/\.html?$/i,"").replace(/[_-]+/g," ").replace(/\b\p{L}/gu,c=>c.toLocaleUpperCase("id"));
let dokumen=[];
function gambar(){const q=(cari?.value||"").trim().toLocaleLowerCase("id");const hasil=dokumen.filter(x=>(x.judul+" "+x.path+" "+x.kategori).toLocaleLowerCase("id").includes(q));jumlah.textContent=hasil.length+" dari "+dokumen.length+" dokumen";wadah.innerHTML=hasil.length?hasil.map(x=>'<a href="./'+x.path.split("/").map(encodeURIComponent).join("/")+'"><b>'+aman(x.judul)+'</b><span>'+aman(x.kategori)+' · '+aman(x.path)+'</span></a>').join(""):'<div class="kosong">Dokumen tidak ditemukan.</div>'}
async function mulai(){try{const r=await fetch(akar+"/git/trees/io?recursive=1",{headers:{Accept:"application/vnd.github+json"}});if(!r.ok)throw Error("HTTP "+r.status);const d=await r.json();dokumen=(d.tree||[]).filter(x=>x.type==="blob"&&/^dokumentasi\/.*\.html?$/i.test(x.path)).map(x=>({path:x.path,judul:judul(x.path),kategori:x.path.split("/").length>2?x.path.split("/")[1].replace(/[_-]+/g," "):"Dokumentasi utama"})).sort((a,b)=>a.judul.localeCompare(b.judul,"id"));gambar()}catch(e){wadah.innerHTML='<div class="kosong">Daftar dokumentasi belum dapat dimuat. Buka folder dokumentasi pada repositori untuk melihat berkas sumber.</div>';jumlah.textContent="Sumber belum terhubung"}}
cari?.addEventListener("input",gambar);mulai();
})();