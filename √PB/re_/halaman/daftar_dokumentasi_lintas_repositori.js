/* Indeks dokumentasi lintas repositori PlanetBintang. */
(()=>{"use strict";
const wadah=document.getElementById("daftar_dokumentasi_lintas_repositori");
const cari=document.getElementById("cari_dokumentasi_lintas_repositori");
const jumlah=document.getElementById("jumlah_dokumentasi_lintas_repositori");
if(!wadah)return;
const repositori=[["pencarianutama","io"],["hubcodepanel","main"],["launcerutama","io"],["elit..","io"],["Reber","main"],["payment","main"],["rep","main"],["project","main"],["meapp","main"],["myapp","main"],["io","io"],["menu","io"],["lisensimediadigital","io"],["southeastapp","io"],["ptl","digital"],["Profile","io"],["modeperbaikan","io"],[".southeastapp.digital","io"],["Docs","io"],["cd","io"],["bank","io"],["aiueon","io"],["file.online","io"],["jenis","io"],["datapost","io"],["...","i"],["Dashboard","io"],["public_html","io"],["pemilik","io"],["ptlstudio","main"],[".sumberkode","io"],["index.html.app","io"],["browser","io"],["al.l","io"],["pb.planetbintang","io"],["100.100.100.10","io"],["aireber","io"],["appmanusim","main"],["PUTIHBIRU","io"],[".run","io"],["view","io"],["sy","io"],["isi","io"],["ol","io"],["www","io"],["webaplikasi","io"],["airefer","main"],[".io","io"],["planetbintang.io","io"],[".github","io"],["PERUSAHAANBISNIS","io"],["transparansi-android-google-samsung","io"],["planetbintang.com","io"],["PB_INTI_CIPTAAN","io"],["putihbiru.planetbintang","io"],["planetbintang.putihbiru","io"]];
const berkas=[["jenis_isi.md","Jenis isi"],["jenis_sistem.md","Jenis sistem"],["kegunaan.md","Kegunaan"],["integrasi_kode.md","Integrasi dan kode"]];
const aman=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function tampilkan(){
 const q=(cari?.value||"").trim().toLocaleLowerCase("id");
 const daftar=repositori.filter(([n])=>!q||n.toLocaleLowerCase("id").includes(q));
 jumlah.textContent=daftar.length+" repositori · "+(daftar.length*4)+" dokumen";
 wadah.innerHTML=daftar.map(([nama,cabang])=>{
  const urlNama=encodeURIComponent(nama);
  const tautan=berkas.map(([file,label])=>'<a href="https://github.com/planetbintang/'+urlNama+'/blob/'+encodeURIComponent(cabang)+'/dokumentasi_planetbintang/'+file+'" target="_blank" rel="noopener noreferrer">'+label+'</a>').join("");
  return '<article class="kartu_dokumentasi_lintas"><div><strong>'+aman(nama)+'</strong><small>planetbintang/'+aman(nama)+' · cabang '+aman(cabang)+'</small></div><nav aria-label="Dokumentasi '+aman(nama)+'">'+tautan+'</nav></article>';
 }).join("")||'<p class="kosong">Tidak ada repositori yang cocok.</p>';
}
cari?.addEventListener("input",tampilkan);tampilkan();
})();
