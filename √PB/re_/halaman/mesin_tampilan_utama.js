(()=>{"use strict";
const pemilik="planetbintang",repositori="planetbintang.putihbiru",cabang="io",direktori="√PB/re_/halaman";
const dasar="https://api.github.com/repos/"+pemilik+"/"+repositori+"/contents/"+encodeURIComponent(direktori).replace(/%2F/g,"/");
const $=id=>document.getElementById(id);
const aman=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const judulkan=s=>s.replace(/\.(html?|css|js)$/i,"").replace(/[_-]+/g," ").replace(/\b\p{L}/gu,x=>x.toLocaleUpperCase("id"));
const ikonKategori={utama:"⌂",dokumentasi:"▤",menu:"☷",repositori:"▦",profil:"◉",pengguna:"♙",pengaturan:"⚙",keamanan:"◇",domain:"◎",publikasi:"↗",halaman:"▣",lainnya:"⌘"};
let semua=[],halaman=[],aset=[],kelompok=[];
function kelompokkan(n){const x=n.toLowerCase();const aturan=[
["Dokumentasi",/^(dokumentasi|panduan|pedoman|aturan|standar|kebijakan)/,"dokumentasi"],
["Menu Repositori",/^(menu_repositori|repositori|berkas|cabang|komit|tag|rilis|masalah|permintaan_penggabungan|proyek|wiki)/,"repositori"],
["Profil dan Pengguna",/^(profil|pengguna|anggota|akun|identitas|organisasi|tim|kolaborator)/,"profil"],
["Keamanan",/^(keamanan|peringatan|kerentanan|kunci_akses|autentikasi|otorisasi|pemulihan)/,"keamanan"],
["Domain dan Jaringan",/^(domain|dns|sertifikat|jaringan|protokol|alamat)/,"domain"],
["Publikasi dan Trafik",/^(publikasi|pages|trafik|statistik|analitik|kunjungan|rilis)/,"publikasi"],
["Pengaturan Sistem",/^(pengaturan|konfigurasi|preferensi|integrasi|otomasi|pelaksanaan)/,"pengaturan"],
["Antarmuka dan Menu",/^(menu|navigasi|tampilan|halaman|beranda|pusat|ruang)/,"menu"]
];for(const [nama,pola,kunci] of aturan)if(pola.test(x))return {nama,kunci};return {nama:"Halaman Lainnya",kunci:"lainnya"};}
function pasangan(h){const dasarNama=h.name.replace(/\.html?$/i,"").toLowerCase();return aset.filter(a=>a.name.replace(/\.(css|js)$/i,"").toLowerCase()===dasarNama);}
function urlBerkas(n){return encodeURIComponent(n);}
function tautanPasangan(a){return '<a href="'+aman(urlBerkas(a.name))+'" target="_blank" rel="noopener">'+(a.name.endsWith(".css")?"◇ ":"⌘ ")+aman(a.name)+'</a>';}
function baris(h){const p=pasangan(h);return '<article class="baris_halaman"><span class="ikon_halaman">▣</span><span class="nama_halaman"><strong>'+aman(judulkan(h.name))+'</strong><small>'+aman(h.name)+'</small></span><a class="tombol_buka" href="'+aman(urlBerkas(h.name))+'">Buka ↗</a></article>'+(p.length?'<details class="dropdown_aset"><summary>Berkas pasangan · '+p.length+'</summary><div class="daftar_pasangan">'+p.map(tautanPasangan).join("")+'</div></details>':'<details class="dropdown_aset"><summary>Berkas pasangan</summary><div class="daftar_pasangan"><span class="keadaan">Tidak ditemukan berkas pasangan bernama sama.</span></div></details>');}
function dataKelompok(sumber){const hasil=new Map();for(const h of sumber){const k=kelompokkan(h.name);if(!hasil.has(k.nama))hasil.set(k.nama,{...k,halaman:[]});hasil.get(k.nama).halaman.push(h);}return [...hasil.values()].sort((a,b)=>a.nama.localeCompare(b.nama,"id"));}
function gambar(sumber){kelompok=dataKelompok(sumber);$("menu_tengah").innerHTML=kelompok.length?kelompok.map((g,i)=>'<details class="kelompok" id="kelompok_'+i+'"><summary><span class="ikon_kategori">'+(ikonKategori[g.kunci]||"⌘")+'</span><span class="nama_kelompok"><strong>'+aman(g.nama)+'</strong><small>'+g.halaman.length+' halaman · navigasi langsung</small></span><span class="panah">⌄</span></summary><div class="isi_kelompok">'+g.halaman.map(baris).join("")+'</div></details>').join(""):'<div class="keadaan">Tidak ada halaman yang sesuai dengan pencarian.</div>';
$("navigasi_kiri").innerHTML=kelompok.map((g,i)=>'<a class="tautan_kelompok" href="#kelompok_'+i+'"><span class="ikon_menu">'+(ikonKategori[g.kunci]||"⌘")+'</span><span>'+aman(g.nama)+'</span><span class="jumlah_kecil">'+g.halaman.length+'</span></a>').join("");
$("daftar_kelompok_kanan").innerHTML=kelompok.map((g,i)=>'<a href="#kelompok_'+i+'">'+aman(g.nama)+' · '+g.halaman.length+'</a>').join("");
$("navigasi_footer").innerHTML=kelompok.slice(0,8).map((g,i)=>'<a href="#kelompok_'+i+'">'+aman(g.nama)+'</a>').join("");
$("jumlah_kelompok").textContent=kelompok.length+" kelompok menu";$("jumlah_kelompok_ringkas").textContent=kelompok.length;
}
function saring(){const q=$("cari_halaman").value.trim().toLocaleLowerCase("id"),k=$("saring_kelompok").value;const hasil=halaman.filter(h=>(!q||(h.name+" "+judulkan(h.name)).toLocaleLowerCase("id").includes(q))&&(!k||kelompokkan(h.name).nama===k));gambar(hasil);$("keterangan_daftar").textContent=q||k?"Menampilkan "+hasil.length+" halaman sesuai penyaring.":"Seluruh halaman dikelompokkan berdasarkan fungsi dan nama berkas.";}
async function muat(){ $("status_sumber").textContent="Memuat direktori";$("menu_tengah").innerHTML='<div class="keadaan">Mengambil daftar berkas dari GitHub…</div>';try{let hasil=[],nomor=1,lanjut=true;while(lanjut&&nomor<=20){const r=await fetch(dasar+"?ref="+cabang+"&per_page=100&page="+nomor,{headers:{Accept:"application/vnd.github+json"}});if(!r.ok)throw Error("GitHub API "+r.status);const d=await r.json();if(!Array.isArray(d))throw Error("Respons direktori tidak sah");hasil.push(...d.filter(x=>x.type==="file"));lanjut=d.length===100;nomor++;}semua=hasil;halaman=hasil.filter(x=>/\.html?$/i.test(x.name)&&x.name.toLowerCase()!=="index.html").sort((a,b)=>a.name.localeCompare(b.name,"id"));aset=hasil.filter(x=>/\.(css|js)$/i.test(x.name));$("jumlah_halaman").textContent=halaman.length;$("jumlah_gaya").textContent=aset.filter(x=>/\.css$/i.test(x.name)).length;$("jumlah_skrip").textContent=aset.filter(x=>/\.js$/i.test(x.name)).length;$("saring_kelompok").innerHTML='<option value="">Semua kelompok</option>'+dataKelompok(halaman).map(g=>'<option value="'+aman(g.nama)+'">'+aman(g.nama)+'</option>').join("");$("status_sumber").textContent="Direktori terhubung";saring();}catch(e){$("status_sumber").textContent="Gagal memuat";$("menu_tengah").innerHTML='<div class="keadaan">'+aman(e.message)+'. Periksa koneksi lalu tekan Muat ulang.</div>';}}
$("cari_halaman").addEventListener("input",saring);$("saring_kelompok").addEventListener("change",saring);$("muat_ulang").addEventListener("click",muat);muat();
})();