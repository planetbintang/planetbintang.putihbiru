(()=> {
"use strict";
const akar=document.querySelector("[data-pb-penjelajah]");if(!akar)return;
const pemilik=akar.dataset.pemilik||"planetbintang",repoAwal=(new URLSearchParams(location.search).get("repo")||akar.dataset.repositori||"planetbintang.putihbiru");
const cabangAwal=akar.dataset.cabang||"io",el=id=>document.getElementById(id);
const aman=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ukuran=n=>n<1024?n+" B":n<1048576?(n/1024).toFixed(1)+" KB":(n/1048576).toFixed(1)+" MB";
const jalurRaw=p=>p.split("/").map(encodeURIComponent).join("/");
let repositori=[],aktif=null,pohon=[],jalur="",terpilih="",waktuMuat=null,pewaktu=null;
const status=s=>{if(el("pb_status"))el("pb_status").textContent=s;};
const urlApi=()=> "https://api.github.com/repos/"+pemilik+"/"+encodeURIComponent(aktif.name);
const urlRaw=()=> "https://raw.githubusercontent.com/"+pemilik+"/"+encodeURIComponent(aktif.name)+"/"+encodeURIComponent(aktif.branch)+"/";
const ikon=x=>x.type==="tree"?"▰":(/\.(png|jpe?g|gif|svg|webp|ico)$/i.test(x.path)?"▧":(/\.(html?|md)$/i.test(x.path)?"▤":"{}"));
async function ambil(url){const r=await fetch(url,{headers:{Accept:"application/vnd.github+json"}});if(!r.ok)throw Error("GitHub API "+r.status+" · "+url);return r.json();}
function gambarRepositori(){
 const cari=(el("pb_cari_repositori")?.value||"").toLocaleLowerCase("id");
 const daftar=repositori.filter(r=>(r.name+" "+(r.description||"")).toLocaleLowerCase("id").includes(cari));
 el("pb_daftar_repositori").innerHTML=daftar.map(r=>'<button class="pb_kartu_repo '+(aktif?.name===r.name?"aktif":"")+'" data-repo="'+aman(r.name)+'"><span class="pb_kartu_repo_simbol">▦</span><span class="pb_kartu_repo_teks"><strong>'+aman(r.name)+'</strong><small>'+aman(r.description||"Repositori PlanetBintang")+'</small></span><span class="pb_kartu_repo_cabang">⑂ '+aman(r.branch)+'</span></button>').join("")||'<p class="pb_kosong">Repositori tidak ditemukan.</p>';
}
async function muatRepositori(){
 el("pb_ringkasan_repositori").textContent="Mengambil daftar repositori publik…";
 try{
  let hasil=[],halaman=1;
  while(halaman<=10){const bagian=await ambil("https://api.github.com/users/"+pemilik+"/repos?type=public&per_page=100&sort=updated&page="+halaman);hasil.push(...bagian);if(bagian.length<100)break;halaman++;}
  repositori=hasil.filter(r=>r.private===false).map(r=>({name:r.name,description:r.description,branch:r.default_branch,html_url:r.html_url,updated_at:r.updated_at,private:false,archived:r.archived})).sort((a,b)=>a.name.localeCompare(b.name,"id"));
  el("pb_ringkasan_repositori").textContent=repositori.length+" repositori publik aktif · isi dibaca langsung dari GitHub";
  gambarRepositori();
  const pilihan=repositori.find(r=>r.name===aktif?.name)||repositori.find(r=>r.name===repoAwal)||repositori[0];if(pilihan)await pilihRepositori(pilihan.name);
 }catch(e){el("pb_ringkasan_repositori").textContent="Daftar repositori tidak dapat dimuat: "+e.message;status("Periksa koneksi atau batas permintaan GitHub API.");}
}
async function pilihRepositori(nama){
 const r=repositori.find(x=>x.name===nama);if(!r)return;
 aktif=r;jalur="";terpilih="";pohon=[];gambarRepositori();
 el("pb_cabang_aktif").textContent="⑂ "+r.branch;
 el("pb_judul_direktori").textContent="Direktori · "+r.name;
 el("pb_pratinjau").hidden=true;el("pb_kosong_pilihan").hidden=false;
 await muatPohon();
}
function anakSaatIni(){
 const hasil=new Map();
 for(const item of pohon){
  if(!item.path.startsWith(jalur?jalur+"/":""))continue;
  const sisa=jalur?item.path.slice(jalur.length+1):item.path;
  if(!sisa)continue;const bagian=sisa.split("/");
  if(bagian.length===1)hasil.set(item.path,{...item,name:bagian[0]});
  else{const p=(jalur?jalur+"/":"")+bagian[0];if(!hasil.has(p))hasil.set(p,{path:p,type:"tree",name:bagian[0]});}
 }
 return [...hasil.values()].sort((a,b)=>a.type===b.type?a.name.localeCompare(b.name,"id"):a.type==="tree"?-1:1);
}
function gambarJejak(){
 const node=el("pb_jejak");let html='<button data-jalur="" class="pb_jejak_tautan">'+aman(aktif?.name||"Repositori")+'</button>',akumulasi="";
 for(const b of jalur.split("/").filter(Boolean)){akumulasi+=(akumulasi?"/":"")+b;html+='<span>/</span><button data-jalur="'+aman(akumulasi)+'" class="pb_jejak_tautan">'+aman(b)+'</button>';}
 node.innerHTML=html;
}
function gambarPohonSamping(){
 const node=el("pb_pohon_samping"),folder=new Map();
 for(const item of pohon){const b=item.path.split("/");for(let i=1;i<b.length;i++){const p=b.slice(0,i).join("/");if(!folder.has(p))folder.set(p,{path:p,name:b[i-1]});}}
 const daftar=[...folder.values()].filter(x=>!jalur||x.path===jalur||x.path.startsWith(jalur+"/")||jalur.startsWith(x.path+"/")).slice(0,250);
 node.innerHTML='<button class="pb_pohon_item '+(!jalur?"aktif":"")+'" data-jalur="">▰ Semua berkas</button>'+daftar.map(x=>'<button class="pb_pohon_item '+(jalur===x.path?"aktif":"")+'" data-jalur="'+aman(x.path)+'">▰ '+aman(x.name)+'</button>').join("");
}
function gambarDaftar(){
 const node=el("pb_daftar_berkas"),cari=(el("pb_cari")?.value||"").toLocaleLowerCase("id");
 let isi=anakSaatIni();if(cari)isi=pohon.filter(x=>x.path.toLocaleLowerCase("id").includes(cari)).map(x=>({...x,name:x.path.split("/").pop()}));
 el("pb_jumlah").textContent=isi.length+" item";
 node.innerHTML=isi.map(x=>'<button class="pb_berkas_fila '+(terpilih===x.path?"terpilih":"")+'" data-jalur="'+aman(x.path)+'" data-jenis="'+x.type+'"><span class="pb_ikon">'+ikon(x)+'</span><span class="pb_nama">'+aman(x.name)+'</span><span class="pb_ringkas">'+(x.type==="tree"?"Direktori":ukuran(x.size||0))+'</span><span class="pb_sha">'+(x.sha||"").slice(0,7)+'</span></button>').join("")||'<p class="pb_kosong">Direktori ini tidak memiliki berkas.</p>';
}
function gambarSemua(){gambarJejak();gambarPohonSamping();gambarDaftar();}
async function muatPohon(){
 if(!aktif)return;status("Membaca seluruh struktur "+aktif.name+"…");
 try{
  const d=await ambil(urlApi()+"/git/trees/"+encodeURIComponent(aktif.branch)+"?recursive=1");
  pohon=(d.tree||[]).filter(x=>x.type==="blob"||x.type==="tree");
  waktuMuat=new Date();el("pb_pembaruan").textContent="Diperbarui "+waktuMuat.toLocaleTimeString("id-ID");
  const berkas=pohon.filter(x=>x.type==="blob").length;
  el("pb_jumlah_total").textContent=berkas+" berkas · "+(pohon.length-berkas)+" direktori";
  gambarSemua();
  status((d.truncated?"Peringatan: GitHub membatasi hasil pohon. ":"")+"Repositori "+aktif.name+" aktif · "+berkas+" berkas terbaca.");
  if(terpilih)bukaBerkas(terpilih);
  if(!pohon.length)status("Repositori ini kosong atau struktur tidak tersedia.");
 }catch(e){status("Gagal membaca "+aktif.name+": "+e.message);}
}
async function bukaBerkas(path){
 const item=pohon.find(x=>x.path===path);if(!item)return;
 if(item.type==="tree"){jalur=path;terpilih="";gambarSemua();el("pb_pratinjau").hidden=true;el("pb_kosong_pilihan").hidden=false;return;}
 terpilih=path;gambarDaftar();el("pb_kosong_pilihan").hidden=true;el("pb_pratinjau").hidden=false;
 el("pb_nama_berkas").textContent=path.split("/").pop();el("pb_jalur_berkas").textContent=path;
 el("pb_isi_berkas").textContent="Memuat isi berkas…";
 const url=urlRaw()+jalurRaw(path),gh="https://github.com/"+pemilik+"/"+encodeURIComponent(aktif.name)+"/blob/"+encodeURIComponent(aktif.branch)+"/"+jalurRaw(path);
 el("pb_buka_github").href=gh;el("pb_buka_raw").href=url;
 try{
  const r=await fetch(url);if(!r.ok)throw Error("HTTP "+r.status);const isi=await r.text(),ext=path.split(".").pop().toLowerCase();
  if(["png","jpg","jpeg","gif","webp","svg","ico"].includes(ext)){el("pb_isi_berkas").innerHTML='<img class="pb_gambar_berkas" alt="'+aman(path)+'" src="'+url+'">';}
  else if(["html","htm"].includes(ext)){
   const base=url.slice(0,url.lastIndexOf("/")+1),html=isi.replace(/<head([^>]*)>/i,'<head$1><base href="'+base.replace(/"/g,"&quot;")+'">');
   el("pb_isi_berkas").replaceChildren();const frame=document.createElement("iframe");frame.className="pb_tampilan_html";frame.setAttribute("sandbox","allow-scripts allow-forms allow-modals");frame.title="Pratinjau "+path;el("pb_isi_berkas").appendChild(frame);frame.srcdoc=html;el("pb_baris_kode").textContent="Pratinjau halaman HTML";
  }else{const pre=document.createElement("pre");pre.className="pb_kode";pre.textContent=isi;el("pb_isi_berkas").replaceChildren(pre);el("pb_baris_kode").textContent=isi.split("\n").length+" baris";}
  status("Isi berkas berhasil dibaca · "+aktif.name+"/"+path);
 }catch(e){el("pb_isi_berkas").textContent="Isi berkas tidak dapat dibaca: "+e.message;status("Pembacaan berkas gagal.");}
}
function pasangAksi(){
 document.addEventListener("click",e=>{
  const repo=e.target.closest("[data-repo]");if(repo){pilihRepositori(repo.dataset.repo);return;}
  const b=e.target.closest("[data-jalur]");if(!b)return;
  const p=b.dataset.jalur;if(b.dataset.jenis==="tree"){jalur=p;terpilih="";gambarSemua();el("pb_pratinjau").hidden=true;el("pb_kosong_pilihan").hidden=false;}
  else if(pohon.some(x=>x.path===p&&x.type==="blob"))bukaBerkas(p);
  else{jalur=p;terpilih="";gambarSemua();el("pb_pratinjau").hidden=true;el("pb_kosong_pilihan").hidden=false;}
 });
 el("pb_cari_repositori")?.addEventListener("input",gambarRepositori);
 el("pb_cari")?.addEventListener("input",gambarDaftar);
 el("pb_muat_repositori")?.addEventListener("click",muatRepositori);
 el("pb_muat_ulang")?.addEventListener("click",muatPohon);
 el("pb_tutup_pratinjau")?.addEventListener("click",()=>{el("pb_pratinjau").hidden=true;el("pb_kosong_pilihan").hidden=false;terpilih="";gambarDaftar();});
 el("pb_salin_jalur")?.addEventListener("click",()=>navigator.clipboard?.writeText(el("pb_jalur_berkas").textContent).then(()=>status("Jalur disalin.")));
 el("pb_kembali")?.addEventListener("click",()=>{jalur=jalur.includes("/")?jalur.slice(0,jalur.lastIndexOf("/")):"";terpilih="";gambarSemua();el("pb_pratinjau").hidden=true;el("pb_kosong_pilihan").hidden=false;});
}
pasangAksi();muatRepositori();pewaktu=setInterval(()=>{muatRepositori();},300000);window.addEventListener("pagehide",()=>clearInterval(pewaktu));
})();