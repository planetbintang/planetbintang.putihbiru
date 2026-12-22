(()=>{
"use strict";
const akar=document.querySelector("[data-pb-penjelajah]");
if(!akar)return;
const pemilik=akar.dataset.pemilik||"planetbintang";
const namaRepo=akar.dataset.repositori||"planetbintang.putihbiru";
const cabang=akar.dataset.cabang||"io";
const awalan=(akar.dataset.awalan||"√PB/re_").replace(/^\/+|\/+$/g,"");
const api="https://api.github.com/repos/"+pemilik+"/"+namaRepo;
const raw="https://raw.githubusercontent.com/"+pemilik+"/"+namaRepo+"/"+encodeURIComponent(cabang)+"/";
const el=id=>document.getElementById(id);
const aman=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const jalurRaw=p=>p.split("/").map(encodeURIComponent).join("/");
let pohon=[],jalur=awalan,terpilih="",waktuMuat=null,pewaktu=null;
const status=s=>{if(el("pb_status"))el("pb_status").textContent=s;};
const ukuran=n=>n<1024?n+" B":n<1048576?(n/1024).toFixed(1)+" KB":(n/1048576).toFixed(1)+" MB";
const ikon=x=>x.type==="tree"?"📁":(/\.(png|jpe?g|gif|svg|webp|ico)$/i.test(x.path)?"▧":(/\.(html?|md)$/i.test(x.path)?"▤":"{}"));
function daftarFolder(){
 const hasil=new Map();
 for(const item of pohon){
  if(!item.path.startsWith(awalan+"/")&&!item.path.startsWith(awalan))continue;
  const sisa=item.path===awalan?"":item.path.slice(awalan.length).replace(/^\//,"");
  if(!sisa)continue;
  const bagian=sisa.split("/");
  if(bagian.length>1){const p=jalur+"/"+bagian[0];if(!hasil.has(p))hasil.set(p,{path:p,type:"tree",name:bagian[0]});}
 }
 return [...hasil.values()].sort((a,b)=>a.name.localeCompare(b.name,"id"));
}
function anakSaatIni(){
 const hasil=new Map();
 for(const item of pohon){
  if(item.path===jalur)continue;
  if(!item.path.startsWith(jalur+"/"))continue;
  const sisa=item.path.slice(jalur.length+1);
  if(!sisa)continue;
  const bagian=sisa.split("/");
  if(bagian.length===1){hasil.set(item.path,{...item,name:bagian[0]});}
  else{const p=jalur+"/"+bagian[0];if(!hasil.has(p))hasil.set(p,{path:p,type:"tree",name:bagian[0]});}
 }
 return [...hasil.values()].sort((a,b)=>a.type===b.type?a.name.localeCompare(b.name,"id"):a.type==="tree"?-1:1);
}
function gambarJejak(){
 const bagian=jalur.split("/"),node=el("pb_jejak");if(!node)return;
 let html='<button data-jalur="'+aman(awalan)+'" class="pb_jejak_tautan">re_</button>';
 let akumulasi=awalan;
 for(const b of bagian.slice(awalan.split("/").length)){akumulasi+="/"+b;html+='<span>/</span><button data-jalur="'+aman(akumulasi)+'" class="pb_jejak_tautan">'+aman(b)+'</button>';}
 node.innerHTML=html;
}
function gambarPohonSamping(){
 const node=el("pb_pohon_samping");if(!node)return;
 const folder=daftarFolder().filter(x=>x.path.split("/").length<=jalur.split("/").length+2).slice(0,100);
 node.innerHTML=folder.map(x=>'<button class="pb_pohon_item '+(jalur===x.path?"aktif":"")+'" data-jalur="'+aman(x.path)+'"><span>📁</span>'+aman(x.name)+'</button>').join("")||'<p class="pb_redup">Direktori akan muncul setelah data dimuat.</p>';
}
function gambarDaftar(){
 const node=el("pb_daftar_berkas");if(!node)return;
 const cari=(el("pb_cari")?.value||"").toLocaleLowerCase("id");
 let isi=anakSaatIni();
 if(cari)isi=pohon.filter(x=>x.path.toLocaleLowerCase("id").includes(cari)).map(x=>({...x,name:x.path.split("/").pop()}));
 el("pb_jumlah").textContent=isi.length+" item";
 node.innerHTML=isi.map(x=>'<button class="pb_berkas_fila '+(terpilih===x.path?"terpilih":"")+'" data-jalur="'+aman(x.path)+'" data-jenis="'+x.type+'"><span class="pb_ikon">'+ikon(x)+'</span><span class="pb_nama">'+aman(x.name)+'</span><span class="pb_ringkas">'+(x.type==="tree"?"Direktori":ukuran(x.size||0))+'</span><span class="pb_sha">'+(x.sha||"").slice(0,7)+'</span></button>').join("")||'<p class="pb_kosong">Tidak ada berkas pada lokasi ini.</p>';
}
function gambarSemua(){gambarJejak();gambarPohonSamping();gambarDaftar();}
async function muatPohon(){
 status("Mengambil daftar berkas dari GitHub…");
 try{
  const r=await fetch(api+"/git/trees/"+encodeURIComponent(cabang)+"?recursive=1",{headers:{Accept:"application/vnd.github+json"}});
  if(!r.ok)throw Error("GitHub API "+r.status+" saat membaca struktur repositori.");
  const d=await r.json();if(d.truncated)status("GitHub membatasi daftar pohon. Sebagian jalur mungkin belum termuat.");
  pohon=(d.tree||[]).filter(x=>x.path===awalan||x.path.startsWith(awalan+"/")).map(x=>({...x,name:x.path.split("/").pop()}));
  waktuMuat=new Date();el("pb_pembaruan").textContent="Diperbarui "+waktuMuat.toLocaleTimeString("id-ID");
  el("pb_jumlah_total").textContent=pohon.filter(x=>x.type==="blob").length+" berkas";
  gambarSemua();if(terpilih)bukaBerkas(terpilih);status("Terhubung · "+pohon.filter(x=>x.type==="blob").length+" berkas dan direktori terbaca.");
  if(!pohon.length)status("Tidak ditemukan isi pada "+awalan+".");
 }catch(e){status("Gagal memuat: "+e.message);}
}
async function bukaBerkas(path){
 const item=pohon.find(x=>x.path===path);if(!item)return;
 if(item.type==="tree"){jalur=path;terpilih="";gambarSemua();el("pb_pratinjau").hidden=true;el("pb_kosong_pilihan").hidden=false;return;}
 terpilih=path;gambarDaftar();el("pb_kosong_pilihan").hidden=true;el("pb_pratinjau").hidden=false;
 el("pb_nama_berkas").textContent=path.split("/").pop();el("pb_jalur_berkas").textContent=path;
 el("pb_isi_berkas").innerHTML='<div class="pb_memuat">Memuat isi berkas langsung dari cabang '+aman(cabang)+'…</div>';
 const url=raw+jalurRaw(path);
 el("pb_buka_github").href="https://github.com/"+pemilik+"/"+namaRepo+"/blob/"+encodeURIComponent(cabang)+"/"+jalurRaw(path);
 el("pb_buka_raw").href=url;
 try{
  const r=await fetch(url,{cache:"no-store"});if(!r.ok)throw Error("HTTP "+r.status);
  const isi=await r.text();const ext=path.split(".").pop().toLowerCase();
  if(["png","jpg","jpeg","gif","webp","svg","ico"].includes(ext)){
   el("pb_isi_berkas").innerHTML='<img class="pb_gambar_berkas" alt="'+aman(path)+'" src="'+url+'">';
  }else if(ext==="html"||ext==="htm"){
   const base=url.slice(0,url.lastIndexOf("/")+1);
   const html=isi.replace(/<head([^>]*)>/i,'<head$1><base href="'+base.replace(/"/g,"&quot;")+'">');
   el("pb_isi_berkas").innerHTML="";
   const frame=document.createElement("iframe");frame.className="pb_tampilan_html";frame.setAttribute("sandbox","allow-scripts allow-forms allow-modals");frame.title="Pratinjau langsung "+path;el("pb_isi_berkas").appendChild(frame);frame.srcdoc=html;
  }else{
   const pra=document.createElement("pre");pra.className="pb_kode";pra.textContent=isi;el("pb_isi_berkas").replaceChildren(pra);
   el("pb_baris_kode").textContent=isi.split("\n").length+" baris";
  }
  status("Berkas aktif · "+path);
 }catch(e){el("pb_isi_berkas").textContent="Tidak dapat membaca berkas: "+e.message;status("Gagal membaca berkas.");}
}
function pasangAksi(){
 document.addEventListener("click",e=>{
  const b=e.target.closest("[data-jalur]");if(!b)return;
  const p=b.dataset.jalur;if(b.dataset.jenis==="tree"||p===awalan||p.startsWith(jalur+"/")&&!pohon.find(x=>x.path===p&&x.type==="blob")){jalur=p;terpilih="";gambarSemua();el("pb_pratinjau").hidden=true;el("pb_kosong_pilihan").hidden=false;}
  else bukaBerkas(p);
 });
 el("pb_cari")?.addEventListener("input",gambarDaftar);
 el("pb_muat_ulang")?.addEventListener("click",muatPohon);
 el("pb_tutup_pratinjau")?.addEventListener("click",()=>{el("pb_pratinjau").hidden=true;el("pb_kosong_pilihan").hidden=false;terpilih="";gambarDaftar();});
 el("pb_salin_jalur")?.addEventListener("click",()=>navigator.clipboard?.writeText(el("pb_jalur_berkas").textContent).then(()=>status("Jalur berkas disalin.")));
 el("pb_kembali")?.addEventListener("click",()=>{jalur=jalur===awalan?awalan:jalur.slice(0,jalur.lastIndexOf("/"));terpilih="";gambarSemua();el("pb_pratinjau").hidden=true;el("pb_kosong_pilihan").hidden=false;});
}
pasangAksi();muatPohon();pewaktu=setInterval(muatPohon,60000);
window.addEventListener("pagehide",()=>clearInterval(pewaktu));
})();