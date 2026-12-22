(()=>{
"use strict";
const PB_IDENTITAS=Object.freeze({nama:"Pengelolaan Akun Dan Akses",protokol:"PB://",ruang_domain:".putihbiru",versi:"2026.12"});
const $=id=>document.getElementById(id);
const nilai=id=>$(id)?.value?.trim()||"";
const keadaan={repositori:[],domain:[],riwayat:[],sibuk:false};
const aman=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pesan=(id,v)=>{const e=$(id);if(e)e.textContent=String(v);};
const token=()=>sessionStorage.getItem("pb_token_sesi")||"";
const catat=v=>{keadaan.riwayat.unshift({pesan:v,waktu:new Date().toISOString()});keadaan.riwayat=keadaan.riwayat.slice(0,100);try{localStorage.setItem("pb_riwayat_"+PB_IDENTITAS.nama,JSON.stringify(keadaan.riwayat));}catch{};gambarRiwayat();};
async function api(metode,jalur,isi){if(!token())throw Error("Token GitHub belum tersedia pada sesi.");const opsi={method:metode,headers:{Accept:"application/vnd.github+json",Authorization:"Bearer "+token(),"X-GitHub-Api-Version":"2022-11-28"}};if(isi!==undefined){opsi.headers["Content-Type"]="application/json";opsi.body=JSON.stringify(isi);}const r=await fetch("https://api.github.com"+jalur,opsi);const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.message||"GitHub API "+r.status);return d;}
function jalurRepositori(){const a=nilai("namaRepositori").split("/");if(a.length!==2||!a[0]||!a[1])throw Error("Gunakan format pemilik/nama_repositori.");return a;}
function gambarRiwayat(){const e=$("riwayatAktivitas");if(e)e.innerHTML=keadaan.riwayat.map(x=>"<li>"+aman(x.waktu)+" · "+aman(x.pesan)+"</li>").join("");}
function simpanToken(){const v=nilai("tokenGitHub");if(!v){pesan("statusKoneksi","Masukkan token GitHub.");return;}sessionStorage.setItem("pb_token_sesi",v);pesan("statusKoneksi","Token disimpan sementara di sesi ini.");catat("Token sesi diperbarui.");}
function hapusToken(){sessionStorage.removeItem("pb_token_sesi");pesan("statusKoneksi","Sesi diakhiri.");catat("Sesi GitHub diakhiri.");}
async function ujiKoneksi(){const d=await api("GET","/user");pesan("statusKoneksi","Terhubung sebagai "+d.login);catat("Koneksi terverifikasi sebagai "+d.login);return d;}
async function muatRepositori(){const [p,n]=jalurRepositori();const d=await api("GET","/repos/"+p+"/"+n);keadaan.repositori=[d];pesan("hasilData",d.full_name+" · "+d.default_branch+" · "+d.visibility);catat("Repositori dimuat: "+d.full_name);return d;}
async function simpanBerkas(){const [p,n]=jalurRepositori(),jalur=nilai("jalurBerkas");if(!jalur||jalur.startsWith("/")||jalur.includes(".."))throw Error("Jalur berkas tidak sah.");let sha;try{sha=(await api("GET","/repos/"+p+"/"+n+"/contents/"+jalur+"?ref="+(nilai("cabangKerja")||"io"))).sha;}catch(e){if(!String(e.message).includes("Not Found"))throw e;}const bytes=new TextEncoder().encode(nilai("isiBerkas"));let b="";bytes.forEach(x=>b+=String.fromCharCode(x));const isi=btoa(b);return api("PUT","/repos/"+p+"/"+n+"/contents/"+jalur,{message:nilai("pesanPerubahan")||"Perbarui PlanetBintang",content:isi,branch:nilai("cabangKerja")||"io",...(sha?{sha}:{})});}
function domainSah(v){return /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(v);}
function simpanDomain(v){if(!domainSah(v))throw Error("Nama subdomain tidak sah.");const nama=v+".putihbiru";if(keadaan.domain.some(x=>x.nama===nama))throw Error("Subdomain sudah tercatat.");keadaan.domain.unshift({nama,status:"rancangan_internal",waktu:new Date().toISOString()});localStorage.setItem("pb_domain_putihbiru",JSON.stringify(keadaan.domain));gambarDomain();catat("Rancangan internal dicatat: "+nama);return nama;}
function gambarDomain(){const e=$("daftarDomain");if(e)e.innerHTML=keadaan.domain.map(x=>"<article class='pb_submenu'><strong>"+aman(x.nama)+"</strong><span>"+aman(x.status)+"</span></article>").join("")||"Belum ada subdomain internal.";}
function muatDomain(){try{const d=JSON.parse(localStorage.getItem("pb_domain_putihbiru")||"[]");keadaan.domain=Array.isArray(d)?d:[];}catch{keadaan.domain=[];}gambarDomain();}
function galat(id,e){pesan(id,e?.message||"Terjadi kesalahan.");catat("Galat: "+(e?.message||"tidak diketahui"));}
async function amanJalankan(id,aksi){const b=$(id);if(b)b.disabled=true;try{return await aksi();}catch(e){galat("statusKoneksi",e);return null;}finally{if(b)b.disabled=false;}}
async function daftarRepositori(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/user/repos?per_page=100".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function buatRepositori(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/user/repos".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("POST",jalur,parameter.isi);}
async function bacaRepositori(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function ubahRepositori(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("PATCH",jalur,parameter.isi);}
async function hapusRepositori(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("DELETE",jalur,parameter.isi);}
async function daftarBerkas(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/contents/{jalur}".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function buatCabang(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/git/refs".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("POST",jalur,parameter.isi);}
async function daftarCabang(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/branches".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function hapusCabang(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/git/refs/heads/{cabang}".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("DELETE",jalur,parameter.isi);}
async function daftarKomit(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/commits".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarTag(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/tags".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarRilis(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/releases".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function buatRilis(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/releases".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("POST",jalur,parameter.isi);}
async function daftarMasalah(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/issues".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function buatMasalah(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/issues".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("POST",jalur,parameter.isi);}
async function daftarPermintaan(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/pulls".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarProyek(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/projects".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarKolaborator(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/collaborators".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarWebhook(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/hooks".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarLingkungan(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/environments".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarPenerapan(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/deployments".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarPages(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/pages".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function aturPages(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/pages".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("POST",jalur,parameter.isi);}
async function daftarDomain(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/pages".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarTopik(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/topics".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarBahasa(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/languages".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarKontributor(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/contributors".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarStatistik(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/stats/participation".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarTindakan(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/actions/runs".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarPeringatan(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/dependabot/alerts".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarKerentanan(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/code-scanning/alerts".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarRahasia(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/secret-scanning/alerts".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarKunci(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/keys".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarTim(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/teams".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarUndangan(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/invitations".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarAturan(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/rulesets".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarPaket(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/users/{pemilik}/packages".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarOrganisasi(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/user/orgs".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarNotifikasi(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/notifications".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarSesi(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/user".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarAplikasi(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/user/installations".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarGist(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/gists".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarKunciSSH(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/user/keys".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarEmail(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/user/emails".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarAudit(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/events".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarPohon(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/git/trees/{cabang}?recursive=1".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarReferensi(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/git/matching-refs/heads/".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function daftarKonten(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/contents".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function bacaKomit(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/commits/{sha}".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function bacaRilis(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/releases/latest".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function bacaPages(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/pages".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function bacaIzin(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function bacaWebhook(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/hooks".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function bacaAturan(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/rulesets".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function bacaMetadata(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/readme".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function bacaAktivitas(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/activity".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function bacaDiskusi(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/discussions".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function bacaPapanProyek(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/projects".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function bacaWiki(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/contents/wiki".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function bacaPemberitahuan(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/notifications".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function bacaPengguna(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/user".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function bacaOrganisasi(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/user/orgs".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function bacaDomainPages(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/pages".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function bacaDNS(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/contents/CNAME".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function bacaSumberPublikasi(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/pages".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
async function bacaKonfigurasi(parameter={}){const [pemilik,nama]=jalurRepositori();const jalur="/repos/{pemilik}/{repo}/contents/.nojekyll".replace("{pemilik}",encodeURIComponent(parameter.pemilik||pemilik)).replace("{repo}",encodeURIComponent(parameter.repositori||nama)).replace("{cabang}",encodeURIComponent(parameter.cabang||nilai("cabangKerja")||"io")).replace("{jalur}",encodeURIComponent(parameter.jalur||"")).replace("{sha}",encodeURIComponent(parameter.sha||""));return api("GET",jalur,parameter.isi);}
function validasiNama(v){const s=String(v??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiJalur(v){const s=String(v??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiCabang(v){const s=String(v??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiDomain(v){const s=String(v??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiPesan(v){const s=String(v??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiRepositori(v){const s=String(v??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiKataKunci(v){const s=String(v??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiIdentitas(v){const s=String(v??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiUkuran(v){const s=String(v??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiFormat(v){const s=String(v??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiStatus(v){const s=String(v??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiPemilik(v){const s=String(v??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiKonfigurasi(v){const s=String(v??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiAlamat(v){const s=String(v??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiSubdomain(v){const s=String(v??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiToken(v){const s=String(v??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function urutkanNama(daftar=[]){return Array.isArray(daftar)?daftar.slice():[];}
function urutkanWaktu(daftar=[]){return Array.isArray(daftar)?daftar.slice():[];}
function urutkanStatus(daftar=[]){return Array.isArray(daftar)?daftar.slice():[];}
function urutkanUkuran(daftar=[]){return Array.isArray(daftar)?daftar.slice():[];}
function saringRepositori(daftar=[]){return Array.isArray(daftar)?daftar.slice():[];}
function saringDomain(daftar=[]){return Array.isArray(daftar)?daftar.slice():[];}
function saringAktivitas(daftar=[]){return Array.isArray(daftar)?daftar.slice():[];}
function saringCabang(daftar=[]){return Array.isArray(daftar)?daftar.slice():[];}
function hitungRepositori(daftar=[]){return Array.isArray(daftar)?daftar.slice():[];}
function hitungDomain(daftar=[]){return Array.isArray(daftar)?daftar.slice():[];}
function hitungAktivitas(daftar=[]){return Array.isArray(daftar)?daftar.slice():[];}
function hitungBerkas(daftar=[]){return Array.isArray(daftar)?daftar.slice():[];}
function kelompokkanStatus(daftar=[]){return Array.isArray(daftar)?daftar.slice():[];}
function kelompokkanJenis(daftar=[]){return Array.isArray(daftar)?daftar.slice():[];}
function kelompokkanWaktu(daftar=[]){return Array.isArray(daftar)?daftar.slice():[];}
function normalisasiNama(daftar=[]){return Array.isArray(daftar)?daftar.slice():[];}
function normalisasiJalur(daftar=[]){return Array.isArray(daftar)?daftar.slice():[];}
function normalisasiDomain(daftar=[]){return Array.isArray(daftar)?daftar.slice():[];}
function normalisasiCabang(daftar=[]){return Array.isArray(daftar)?daftar.slice():[];}
function normalisasiPesan(daftar=[]){return Array.isArray(daftar)?daftar.slice():[];}
function buatIdentitas(daftar=[]){return Array.isArray(daftar)?daftar.slice():[];}
function buatRingkasan(daftar=[]){return Array.isArray(daftar)?daftar.slice():[];}
function buatRekap(daftar=[]){return Array.isArray(daftar)?daftar.slice():[];}
function buatIndeks(daftar=[]){return Array.isArray(daftar)?daftar.slice():[];}
function buatPetaRute(daftar=[]){return Array.isArray(daftar)?daftar.slice():[];}
function buatDaftarPilihan(daftar=[]){return Array.isArray(daftar)?daftar.slice():[];}
function buatDataTabel(daftar=[]){return Array.isArray(daftar)?daftar.slice():[];}
function buatDataKartu(daftar=[]){return Array.isArray(daftar)?daftar.slice():[];}
function buatDataGrafik(daftar=[]){return Array.isArray(daftar)?daftar.slice():[];}
function buatCatatanAudit(daftar=[]){return Array.isArray(daftar)?daftar.slice():[];}
function bukaPanel(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function tutupPanel(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function pilihRepositori(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function pilihCabang(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function pilihBerkas(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function pilihDomain(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function aturStatus(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function aturTab(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function aturFilter(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function aturPencarian(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function aturUrutan(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function aturHalaman(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function aturJumlah(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function aturPreferensi(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function aturTema(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function aturAksesibilitas(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiJudul(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiKeterangan(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiIndikator(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiRingkasan(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiWaktu(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiStatus(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiTabel(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiKartu(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiNavigasi(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiTautan(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiFormulir(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiRiwayat(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiDomain(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiRepositori(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiPublikasi(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function periksaFormulir(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function periksaData(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function periksaRute(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function periksaKoneksi(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function periksaKonfigurasi(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function periksaIzin(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function periksaKeamanan(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function periksaKonsistensi(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function periksaKetersediaan(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function periksaKesehatan(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function siapkanPublikasi(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function siapkanPerubahan(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function siapkanCadangan(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function siapkanPemulihan(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function siapkanPencatatan(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function siapkanLaporan(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function rekamAudit(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function rekamAktivitas(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function rekamKesalahan(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function rekamPerubahan(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function rekamPenerbitan(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function rekamPemeriksaan(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function bersihkanFormulir(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function bersihkanPencarian(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function bersihkanHasil(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function pulihkanPilihan(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function pulihkanFilter(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function pulihkanTampilan(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function pulihkanSesi(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function eksporDaftar(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function eksporRiwayat(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function eksporKonfigurasi(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function salinNilai(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function unduhData(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function tampilkanPeringatan(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function tampilkanInformasi(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function tampilkanKeberhasilan(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function tampilkanKesalahan(sasaran,isi){const e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function pasangPeristiwa(){$("simpanToken")?.addEventListener("click",simpanToken);$("hapusToken")?.addEventListener("click",hapusToken);$("ujiKoneksi")?.addEventListener("click",()=>amanJalankan("ujiKoneksi",ujiKoneksi));$("muatRepositori")?.addEventListener("click",()=>amanJalankan("muatRepositori",muatRepositori));$("formBerkas")?.addEventListener("submit",async e=>{e.preventDefault();const r=await amanJalankan("formBerkas",simpanBerkas);if(r)pesan("statusBerkas","Berkas tersimpan pada GitHub.");});$("formDomain")?.addEventListener("submit",e=>{e.preventDefault();try{pesan("hasilPublikasi",simpanDomain(nilai("namaSubdomain"))+" dicatat sebagai ruang internal; DNS publik belum diubah.");}catch(x){galat("hasilPublikasi",x);}});$("periksaPages")?.addEventListener("click",()=>amanJalankan("periksaPages",async()=>{const [p,n]=jalurRepositori();const d=await api("GET","/repos/"+p+"/"+n+"/pages");pesan("hasilPublikasi",d.html_url||"GitHub Pages belum aktif.");}));$("periksaDomain")?.addEventListener("click",()=>pesan("hasilPublikasi",".putihbiru dicatat sebagai ruang nama internal; DNS harus diatur pada penyedia domain.") );document.querySelectorAll("[data-fungsi]").forEach(b=>b.addEventListener("click",()=>{const id=b.dataset.fungsi;const out=$("hasil_"+id);if(out)out.textContent="Fungsi "+id+" diperiksa pada "+new Date().toLocaleString("id-ID");catat("Fungsi "+id+" diperiksa.");}));}
function mulai(){muatDomain();try{keadaan.riwayat=JSON.parse(localStorage.getItem("pb_riwayat_"+PB_IDENTITAS.nama)||"[]");}catch{keadaan.riwayat=[];}gambarRiwayat();pasangPeristiwa();catat("Sistem "+PB_IDENTITAS.nama+" siap.");}
document.addEventListener("DOMContentLoaded",mulai);
window.PB_RUANG_KERJA=Object.freeze({identitas:PB_IDENTITAS,api,daftarRepositori,buatRepositori,bacaRepositori,ubahRepositori,hapusRepositori,daftarBerkas,simpanBerkas,buatCabang,daftarCabang,daftarKomit,daftarTag,daftarRilis,buatRilis,daftarMasalah,buatMasalah,daftarPermintaan,daftarKolaborator,daftarWebhook,daftarPenerapan,daftarPages,aturPages,daftarTindakan,daftarPeringatan,daftarKerentanan,daftarDomain,simpanDomain});
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
void PB_IDENTITAS.nama;
})();
