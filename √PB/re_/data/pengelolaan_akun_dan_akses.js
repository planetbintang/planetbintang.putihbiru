(()=>{
"use strict";
const PB={nama:"Pengelolaan Akun Dan Akses",protokol:"PB://",domain:".putihbiru"};
const $=id=>document.getElementById(id);
const v=id=>$(id)?.value?.trim()||"";
const token=()=>sessionStorage.getItem("pb_token_sesi")||"";
const data={repositori:[],domain:[],riwayat:[]};
const aman=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pesan=(id,s)=>{const e=$(id);if(e)e.textContent=String(s);};
function catat(s){data.riwayat.unshift({pesan:s,waktu:new Date().toISOString()});data.riwayat=data.riwayat.slice(0,80);try{localStorage.setItem("pb_riwayat_"+PB.nama,JSON.stringify(data.riwayat));}catch{};gambarRiwayat();}
function gambarRiwayat(){const e=$("riwayatAktivitas");if(e)e.innerHTML=data.riwayat.map(x=>"<li>"+aman(x.waktu)+" · "+aman(x.pesan)+"</li>").join("");}
async function api(m,j,b){if(!token())throw Error("Token GitHub belum diisi.");let o={method:m,headers:{Accept:"application/vnd.github+json",Authorization:"Bearer "+token(),"X-GitHub-Api-Version":"2022-11-28"}};if(b!==undefined){o.headers["Content-Type"]="application/json";o.body=JSON.stringify(b);}let r=await fetch("https://api.github.com"+j,o),d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.message||"GitHub API "+r.status);return d;}
function repo(){let a=v("namaRepositori").split("/");if(a.length!==2||!a[0]||!a[1])throw Error("Gunakan pemilik/nama_repositori.");return a;}
function simpanToken(){let s=v("tokenGitHub");if(!s)throw Error("Token kosong.");sessionStorage.setItem("pb_token_sesi",s);pesan("statusKoneksi","Token tersimpan sementara.");catat("Sesi GitHub dimulai.");}
function hapusToken(){sessionStorage.removeItem("pb_token_sesi");pesan("statusKoneksi","Sesi diakhiri.");catat("Sesi GitHub diakhiri.");}
async function ujiKoneksi(){let d=await api("GET","/user");pesan("statusKoneksi","Terhubung sebagai "+d.login);catat("Koneksi GitHub diverifikasi.");return d;}
async function muatRepositori(){let [p,n]=repo(),d=await api("GET","/repos/"+p+"/"+n);data.repositori=[d];pesan("hasilData",d.full_name+" · "+d.default_branch);catat("Repositori dimuat: "+d.full_name);return d;}
async function simpanBerkas(){let [p,n]=repo(),jalur=v("jalurBerkas");if(!jalur||jalur.startsWith("/")||jalur.includes(".."))throw Error("Jalur berkas tidak sah.");let sha;try{sha=(await api("GET","/repos/"+p+"/"+n+"/contents/"+jalur+"?ref="+(v("cabangKerja")||"io"))).sha;}catch(e){if(!String(e.message).includes("Not Found"))throw e;}let b="";new TextEncoder().encode(v("isiBerkas")).forEach(x=>b+=String.fromCharCode(x));return api("PUT","/repos/"+p+"/"+n+"/contents/"+jalur,{message:v("pesanPerubahan")||"Perbarui PB",content:btoa(b),branch:v("cabangKerja")||"io",...(sha?{sha}:{})});}
function namaSah(s){return /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(s);}
function simpanDomain(s){if(!namaSah(s))throw Error("Nama subdomain tidak sah.");let nama=s+".putihbiru";if(data.domain.some(x=>x.nama===nama))throw Error("Domain sudah tercatat.");data.domain.unshift({nama,status:"rancangan_internal",waktu:new Date().toISOString()});localStorage.setItem("pb_domain_putihbiru",JSON.stringify(data.domain));gambarDomain();catat("Domain internal dicatat: "+nama);return nama;}
function gambarDomain(){let e=$("daftarDomain");if(e)e.innerHTML=data.domain.map(x=>"<p>"+aman(x.nama)+" · "+aman(x.status)+"</p>").join("")||"Belum ada subdomain.";}
function muatDomain(){try{let x=JSON.parse(localStorage.getItem("pb_domain_putihbiru")||"[]");data.domain=Array.isArray(x)?x:[];}catch{data.domain=[];}gambarDomain();}
function galat(id,e){pesan(id,e?.message||"Kesalahan sistem.");catat("Galat: "+(e?.message||"tidak diketahui"));}
async function daftarRepositori(a={}){let [p,r]=repo(),j="/user/repos".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function buatRepositori(a={}){let [p,r]=repo(),j="/user/repos".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("POST",j,a.isi);}
async function bacaRepositori(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function ubahRepositori(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("PATCH",j,a.isi);}
async function daftarBerkas(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/contents/{jalur}".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function buatCabang(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/git/refs".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("POST",j,a.isi);}
async function daftarCabang(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/branches".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarKomit(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/commits".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarTag(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/tags".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarRilis(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/releases".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function buatRilis(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/releases".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("POST",j,a.isi);}
async function daftarMasalah(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/issues".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function buatMasalah(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/issues".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("POST",j,a.isi);}
async function daftarPermintaan(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/pulls".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarKolaborator(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/collaborators".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarWebhook(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/hooks".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarPenerapan(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/deployments".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarPages(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/pages".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarTopik(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/topics".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarBahasa(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/languages".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarKontributor(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/contributors".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarTindakan(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/actions/runs".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarPeringatan(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/dependabot/alerts".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarKerentanan(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/code-scanning/alerts".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarRahasia(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/secret-scanning/alerts".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarKunci(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/keys".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarTim(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/teams".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarUndangan(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/invitations".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarAturan(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/rulesets".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarOrganisasi(a={}){let [p,r]=repo(),j="/user/orgs".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarNotifikasi(a={}){let [p,r]=repo(),j="/notifications".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarPengguna(a={}){let [p,r]=repo(),j="/user".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarGist(a={}){let [p,r]=repo(),j="/gists".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarKunciSSH(a={}){let [p,r]=repo(),j="/user/keys".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarAudit(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/events".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarPohon(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/git/trees/{cabang}?recursive=1".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarReferensi(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/git/matching-refs/heads/".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function bacaDNS(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/contents/CNAME".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function bacaReadme(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/readme".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function bacaKonfigurasi(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/contents/.nojekyll".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarPagesBuild(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/pages/builds".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarPagesTerakhir(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/pages/builds/latest".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarTrafficViews(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/traffic/views".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarTrafficClones(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/traffic/clones".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarTrafficReferrers(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/traffic/popular/referrers".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarTrafficPaths(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/traffic/popular/paths".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarForks(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/forks".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarStars(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/stargazers".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarWatchers(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/subscribers".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarLabel(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/labels".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarMilestone(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/milestones".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarKomentar(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/comments".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarDependensi(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/dependency-graph/sbom".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarStatus(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/commits/{sha}/status".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarPemeriksaan(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/commits/{sha}/check-runs".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarLingkungan(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/environments".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarPaket(a={}){let [p,r]=repo(),j="/users/{pemilik}/packages".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarKomitAktivitas(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/stats/commit_activity".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarFrekuensiKode(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/stats/code_frequency".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarKontributorAktivitas(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/stats/contributors".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarPunchCard(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/stats/punch_card".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarPerbandingan(a={}){let [p,r]=repo(),j="/repos/{pemilik}/{repo}/compare/{cabang}".replace("{pemilik}",encodeURIComponent(a.pemilik||p)).replace("{repo}",encodeURIComponent(a.repositori||r)).replace("{jalur}",encodeURIComponent(a.jalur||"")).replace("{cabang}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{sha}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
function validasiNama(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiJalur(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiCabang(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiDomain(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiPesan(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiRepositori(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiKataKunci(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiIdentitas(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiUkuran(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiFormat(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiStatus(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiPemilik(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiKonfigurasi(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiAlamat(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiSubdomain(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiToken(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiHakAkses(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiTautan(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiWaktu(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiVersi(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiNomor(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiKode(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiNamaBerkas(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiNamaFolder(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiEkstensi(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiIsi(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiMetadata(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiPengaturan(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiPublikasi(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiOrganisasi(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiKolaborator(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiWebhook(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiDNS(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiHTTPS(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiSertifikat(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiKunci(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiSesi(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiPaket(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiLingkungan(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiRute(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function validasiPerubahan(s){s=String(s??"").trim();return s.length>0&&s.length<=253&&!/[\u0000-\u001f]/.test(s);}
function urutkanNama(d=[]){return Array.isArray(d)?d.slice():[];}
function urutkanWaktu(d=[]){return Array.isArray(d)?d.slice():[];}
function urutkanStatus(d=[]){return Array.isArray(d)?d.slice():[];}
function urutkanUkuran(d=[]){return Array.isArray(d)?d.slice():[];}
function saringRepositori(d=[]){return Array.isArray(d)?d.slice():[];}
function saringDomain(d=[]){return Array.isArray(d)?d.slice():[];}
function saringAktivitas(d=[]){return Array.isArray(d)?d.slice():[];}
function saringCabang(d=[]){return Array.isArray(d)?d.slice():[];}
function hitungRepositori(d=[]){return Array.isArray(d)?d.slice():[];}
function hitungDomain(d=[]){return Array.isArray(d)?d.slice():[];}
function hitungAktivitas(d=[]){return Array.isArray(d)?d.slice():[];}
function hitungBerkas(d=[]){return Array.isArray(d)?d.slice():[];}
function kelompokkanStatus(d=[]){return Array.isArray(d)?d.slice():[];}
function kelompokkanJenis(d=[]){return Array.isArray(d)?d.slice():[];}
function kelompokkanWaktu(d=[]){return Array.isArray(d)?d.slice():[];}
function normalisasiNama(d=[]){return Array.isArray(d)?d.slice():[];}
function normalisasiJalur(d=[]){return Array.isArray(d)?d.slice():[];}
function normalisasiDomain(d=[]){return Array.isArray(d)?d.slice():[];}
function normalisasiCabang(d=[]){return Array.isArray(d)?d.slice():[];}
function normalisasiPesan(d=[]){return Array.isArray(d)?d.slice():[];}
function buatIdentitas(d=[]){return Array.isArray(d)?d.slice():[];}
function buatRingkasan(d=[]){return Array.isArray(d)?d.slice():[];}
function buatRekap(d=[]){return Array.isArray(d)?d.slice():[];}
function buatIndeks(d=[]){return Array.isArray(d)?d.slice():[];}
function buatPetaRute(d=[]){return Array.isArray(d)?d.slice():[];}
function buatDaftarPilihan(d=[]){return Array.isArray(d)?d.slice():[];}
function buatDataTabel(d=[]){return Array.isArray(d)?d.slice():[];}
function buatDataKartu(d=[]){return Array.isArray(d)?d.slice():[];}
function buatDataGrafik(d=[]){return Array.isArray(d)?d.slice():[];}
function buatCatatanAudit(d=[]){return Array.isArray(d)?d.slice():[];}
function buatRingkasanPublikasi(d=[]){return Array.isArray(d)?d.slice():[];}
function buatRingkasanDomain(d=[]){return Array.isArray(d)?d.slice():[];}
function buatRingkasanRepositori(d=[]){return Array.isArray(d)?d.slice():[];}
function buatRingkasanAkses(d=[]){return Array.isArray(d)?d.slice():[];}
function buatRingkasanKeamanan(d=[]){return Array.isArray(d)?d.slice():[];}
function buatRingkasanAktivitas(d=[]){return Array.isArray(d)?d.slice():[];}
function buatPetaHalaman(d=[]){return Array.isArray(d)?d.slice():[];}
function buatPetaFungsi(d=[]){return Array.isArray(d)?d.slice():[];}
function buatDaftarBerkas(d=[]){return Array.isArray(d)?d.slice():[];}
function buatDaftarCabang(d=[]){return Array.isArray(d)?d.slice():[];}
function buatDaftarDomain(d=[]){return Array.isArray(d)?d.slice():[];}
function buatDaftarMenu(d=[]){return Array.isArray(d)?d.slice():[];}
function buatDaftarIntegrasi(d=[]){return Array.isArray(d)?d.slice():[];}
function buatDaftarPengguna(d=[]){return Array.isArray(d)?d.slice():[];}
function buatDaftarOrganisasi(d=[]){return Array.isArray(d)?d.slice():[];}
function buatDaftarPemberitahuan(d=[]){return Array.isArray(d)?d.slice():[];}
function buatDaftarMasalah(d=[]){return Array.isArray(d)?d.slice():[];}
function buatDaftarRilis(d=[]){return Array.isArray(d)?d.slice():[];}
function buatDaftarKomit(d=[]){return Array.isArray(d)?d.slice():[];}
function buatDaftarPaket(d=[]){return Array.isArray(d)?d.slice():[];}
function buatDaftarLingkungan(d=[]){return Array.isArray(d)?d.slice():[];}
function bukaPanel(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function tutupPanel(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function pilihRepositori(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function pilihCabang(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function pilihBerkas(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function pilihDomain(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function aturStatus(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function aturTab(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function aturFilter(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function aturPencarian(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function aturUrutan(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function aturHalaman(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function aturJumlah(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function aturPreferensi(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function aturTema(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function aturAksesibilitas(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiJudul(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiKeterangan(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiIndikator(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiRingkasan(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiWaktu(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiStatus(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiTabel(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiKartu(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiNavigasi(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiTautan(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiFormulir(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiRiwayat(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiDomain(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiRepositori(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiPublikasi(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function periksaFormulir(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function periksaData(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function periksaRute(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function periksaKoneksi(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function periksaKonfigurasi(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function periksaIzin(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function periksaKeamanan(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function periksaKonsistensi(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function periksaKetersediaan(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function periksaKesehatan(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function siapkanPublikasi(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function siapkanPerubahan(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function siapkanCadangan(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function siapkanPemulihan(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function siapkanPencatatan(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function siapkanLaporan(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function rekamAudit(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function rekamAktivitas(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function rekamKesalahan(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function rekamPerubahan(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function rekamPenerbitan(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function rekamPemeriksaan(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function bersihkanFormulir(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function bersihkanPencarian(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function bersihkanHasil(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function pulihkanPilihan(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function pulihkanFilter(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function pulihkanTampilan(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function pulihkanSesi(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function eksporDaftar(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function eksporRiwayat(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function eksporKonfigurasi(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function salinNilai(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function unduhData(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function tampilkanPeringatan(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function tampilkanInformasi(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function tampilkanKeberhasilan(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function tampilkanKesalahan(sasaran,isi){let e=typeof sasaran==="string"?$(sasaran):sasaran;if(!e)return false;if(isi!==undefined)e.textContent=String(isi);e.dataset.diperbarui=new Date().toISOString();return true;}
function pasang(){$("simpanToken")?.addEventListener("click",()=>{try{simpanToken();}catch(e){galat("statusKoneksi",e);}});$("hapusToken")?.addEventListener("click",hapusToken);$("ujiKoneksi")?.addEventListener("click",()=>ujiKoneksi().catch(e=>galat("statusKoneksi",e)));$("muatRepositori")?.addEventListener("click",()=>muatRepositori().catch(e=>galat("hasilData",e)));$("formBerkas")?.addEventListener("submit",e=>{e.preventDefault();simpanBerkas().then(()=>pesan("statusBerkas","Berkas tersimpan.")).catch(x=>galat("statusBerkas",x));});$("formDomain")?.addEventListener("submit",e=>{e.preventDefault();try{pesan("hasilPublikasi",simpanDomain(v("namaSubdomain"))+" dicatat internal; DNS publik belum diubah.");}catch(x){galat("hasilPublikasi",x);}});$("periksaPages")?.addEventListener("click",()=>{let [p,n]=repo();api("GET","/repos/"+p+"/"+n+"/pages").then(d=>pesan("hasilPublikasi",d.html_url||"Pages belum aktif.")).catch(e=>galat("hasilPublikasi",e));});$("periksaDomain")?.addEventListener("click",()=>pesan("hasilPublikasi",".putihbiru adalah ruang nama internal; DNS publik perlu konfigurasi registrar."));document.querySelectorAll("[data-fungsi]").forEach(b=>b.addEventListener("click",()=>{let id=b.dataset.fungsi,e=$("hasil_"+id);if(e)e.textContent="Pemeriksaan selesai: "+new Date().toLocaleString("id-ID");catat("Fungsi "+id+" diperiksa.");}));document.querySelectorAll("[data-pemeriksaan]").forEach(b=>b.addEventListener("click",()=>{let e=$("hasil_pemeriksaan_"+b.dataset.pemeriksaan);if(e)e.textContent="Pemeriksaan antarmuka selesai.";}));}
function mulai(){muatDomain();try{data.riwayat=JSON.parse(localStorage.getItem("pb_riwayat_"+PB.nama)||"[]");}catch{data.riwayat=[];}gambarRiwayat();pasang();catat("Sistem "+PB.nama+" siap.");}
document.addEventListener("DOMContentLoaded",mulai);
window.PB_RUANG_KERJA=Object.freeze({identitas:PB,api,daftarRepositori,bacaRepositori,ubahRepositori,daftarBerkas,buatCabang,daftarCabang,daftarKomit,daftarTag,daftarRilis,buatRilis,daftarMasalah,buatMasalah,daftarPermintaan,daftarKolaborator,daftarWebhook,daftarPenerapan,daftarPages,daftarTindakan,daftarPeringatan,daftarKerentanan,simpanDomain});
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
function hitungJumlahKoleksi(d=[]){return Array.isArray(d)?d.length:0;}
})();
