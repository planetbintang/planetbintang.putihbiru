(()=>{"use strict";
const pemilik="planetbintang",repositori="planetbintang.putihbiru",cabang="io";
const direktori="√PB/re_/halaman",api="https://api.github.com/repos/"+pemilik+"/"+repositori+"/contents/"+encodeURIComponent(direktori).replace(/%2F/g,"/")+"?ref="+cabang;
const $=id=>document.getElementById(id);
const daftar=$("daftar_halaman"),cari=$("cari_halaman");
let berkas=[],terpilih="";
const aman=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const nama=s=>s.replace(/\.html$/i,"").replace(/[_-]+/g," ").replace(/\b\p{L}/gu,x=>x.toUpperCase());
function status(s){$("status_sumber").textContent=s;}
function kaitan(html){const pola=/<(?:link|script)\b[^>]*(?:href|src)=["']([^"']+\.(?:css|js)(?:\?[^"']*)?)["'][^>]*>/gi;const hasil=new Set();let m;while((m=pola.exec(html)))hasil.add(m[1].split("?")[0]);return [...hasil];}
function lukis(){const q=cari.value.trim().toLocaleLowerCase("id");const cocok=berkas.filter(x=>(x.name+" "+nama(x.name)).toLocaleLowerCase("id").includes(q));$("jumlah_hasil").textContent=cocok.length+" dari "+berkas.length+" halaman";$("keterangan_daftar").textContent=q?"Hasil pencarian halaman dan berkas terkait.":"Pilih halaman untuk menampilkan antarmuka beserta CSS dan JavaScript aslinya.";if(!cocok.length){daftar.innerHTML='<div class="keadaan">Tidak ada halaman yang cocok dengan pencarian.</div>';return;}daftar.innerHTML=cocok.map((x,i)=>{const n=nama(x.name);const aset=kaitan(x.content||"");return '<article class="kartu"><div class="kartu_utama"><div class="kartu_ikon"><span>√</span><span>HALAMAN SISTEM</span></div><h3>'+aman(n)+'</h3><p>'+aman(x.path)+'</p></div><div class="kartu_bawah"><span>'+aset.filter(a=>a.endsWith(".css")).length+' CSS · '+aset.filter(a=>a.endsWith(".js")).length+' JS</span><button type="button" data-buka="'+aman(x.path)+'">Tampilkan</button></div></article>';}).join("");}
async function muat(){status("Mengambil data");daftar.innerHTML='<div class="keadaan">Mengambil seluruh halaman dari GitHub…</div>';try{const r=await fetch(api,{headers:{Accept:"application/vnd.github+json"}});if(!r.ok)throw Error("GitHub API memberikan status "+r.status);const d=await r.json();berkas=d.filter(x=>x.type==="file"&&/\.html?$/i.test(x.name)&&x.name.toLowerCase()!=="index.html").sort((a,b)=>a.name.localeCompare(b.name,"id"));const semua=d.filter(x=>x.type==="file");$("jumlah_halaman").textContent=berkas.length;$("jumlah_gaya").textContent=semua.filter(x=>/\.css$/i.test(x.name)).length;$("jumlah_skrip").textContent=semua.filter(x=>/\.js$/i.test(x.name)).length;status("Terhubung");lukis();}catch(e){status("Tidak tersedia");daftar.innerHTML='<div class="keadaan">Direktori belum dapat dibaca: '+aman(e.message)+'. Periksa koneksi lalu muat ulang.</div>';}}
async function tampilkan(jalur){const item=berkas.find(x=>x.path===jalur);if(!item)return;terpilih=jalur;$("judul_tampil").textContent=nama(item.name);$("jalur_tampil").textContent=item.path;$("buka_tab").href="../"+item.name;$("bingkai_halaman").src="../"+encodeURI(item.name);$("ruang_tampil").hidden=false;$("ruang_tampil").scrollIntoView({behavior:"smooth",block:"start"});}
daftar.addEventListener("click",e=>{const b=e.target.closest("[data-buka]");if(b)tampilkan(b.dataset.buka);});
cari.addEventListener("input",lukis);
$("muat_ulang").addEventListener("click",muat);
$("tampilkan_semua").addEventListener("click",()=>{cari.value="";lukis();});
$("tutup_tampil").addEventListener("click",()=>{$("ruang_tampil").hidden=true;$("bingkai_halaman").src="about:blank";terpilih="";});
muat();
})();