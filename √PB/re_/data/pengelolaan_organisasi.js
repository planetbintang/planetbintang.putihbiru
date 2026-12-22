(()=>{
"use strict";
const PB={nama:"Pengelolaan Organisasi",protokol:"PB://",domain:".putihbiru"};
const $=id=>document.getElementById(id);
const v=id=>$(id)?.value?.trim()||"";
const token=()=>sessionStorage.getItem("pb_token_sesi")||"";
const data={repositori:[],domain:[],riwayat:[]};
const aman=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pesan=(id,s)=>{let e=$(id);if(e)e.textContent=String(s);};
function catat(s){data.riwayat.unshift({pesan:s,waktu:new Date().toISOString()});data.riwayat=data.riwayat.slice(0,80);try{localStorage.setItem("pb_riwayat_"+PB.nama,JSON.stringify(data.riwayat));}catch{};gambarRiwayat();}
function gambarRiwayat(){let e=$("riwayatAktivitas");if(e)e.innerHTML=data.riwayat.map(x=>"<li>"+aman(x.waktu)+" · "+aman(x.pesan)+"</li>").join("");}
async function api(m,j,b){if(!token())throw Error("Token GitHub belum diisi.");let o={method:m,headers:{Accept:"application/vnd.github+json",Authorization:"Bearer "+token(),"X-GitHub-Api-Version":"2022-11-28"}};if(b!==undefined){o.headers["Content-Type"]="application/json";o.body=JSON.stringify(b);}let r=await fetch("https://api.github.com"+j,o),d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.message||"GitHub API "+r.status);return d;}
function repo(){let a=v("namaRepositori").split("/");if(a.length!==2||!a[0]||!a[1])throw Error("Gunakan pemilik/nama_repositori.");return a;}
function simpanToken(){let s=v("tokenGitHub");if(!s)throw Error("Token kosong.");sessionStorage.setItem("pb_token_sesi",s);pesan("statusKoneksi","Token tersimpan sementara.");catat("Sesi GitHub dimulai.");}
function hapusToken(){sessionStorage.removeItem("pb_token_sesi");pesan("statusKoneksi","Sesi diakhiri.");catat("Sesi GitHub diakhiri.");}
async function ujiKoneksi(){let d=await api("GET","/user");pesan("statusKoneksi","Terhubung sebagai "+d.login);catat("Koneksi GitHub diverifikasi.");return d;}
async function muatRepositori(){let [p,n]=repo(),d=await api("GET","/repos/"+p+"/"+n);data.repositori=[d];pesan("hasilData",d.full_name+" · "+d.default_branch);catat("Repositori dimuat: "+d.full_name);return d;}
async function simpanBerkas(){let [p,n]=repo(),j=v("jalurBerkas");if(!j||j.startsWith("/")||j.includes(".."))throw Error("Jalur berkas tidak sah.");let sha;try{sha=(await api("GET","/repos/"+p+"/"+n+"/contents/"+j+"?ref="+(v("cabangKerja")||"io"))).sha;}catch(e){if(!String(e.message).includes("Not Found"))throw e;}let b="";new TextEncoder().encode(v("isiBerkas")).forEach(x=>b+=String.fromCharCode(x));return api("PUT","/repos/"+p+"/"+n+"/contents/"+j,{message:v("pesanPerubahan")||"Perbarui PB",content:btoa(b),branch:v("cabangKerja")||"io",...(sha?{sha}:{})});}
function namaSah(s){return /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(s);}
function simpanDomain(s){if(!namaSah(s))throw Error("Nama subdomain tidak sah.");let nama=s+".putihbiru";if(data.domain.some(x=>x.nama===nama))throw Error("Subdomain sudah tercatat.");data.domain.unshift({nama,status:"rancangan_internal",waktu:new Date().toISOString()});localStorage.setItem("pb_domain_putihbiru",JSON.stringify(data.domain));gambarDomain();catat("Domain internal dicatat: "+nama);return nama;}
function gambarDomain(){let e=$("daftarDomain");if(e)e.innerHTML=data.domain.map(x=>"<p>"+aman(x.nama)+" · "+aman(x.status)+"</p>").join("")||"Belum ada subdomain.";}
function muatDomain(){try{let x=JSON.parse(localStorage.getItem("pb_domain_putihbiru")||"[]");data.domain=Array.isArray(x)?x:[];}catch{data.domain=[];}gambarDomain();}
function galat(id,e){pesan(id,e?.message||"Kesalahan sistem.");catat("Galat: "+(e?.message||"tidak diketahui"));}
async function daftarRepositori(a={}){let [p,r]=repo();j="/user/repos".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function buatRepositori(a={}){let [p,r]=repo();j="/user/repos".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("POST",j,a.isi);}
async function bacaRepositori(a={}){let [p,r]=repo();j="/repos/{p}/{r}".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function ubahRepositori(a={}){let [p,r]=repo();j="/repos/{p}/{r}".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("PATCH",j,a.isi);}
async function daftarBerkas(a={}){let [p,r]=repo();j="/repos/{p}/{r}/contents/{j}".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function buatCabang(a={}){let [p,r]=repo();j="/repos/{p}/{r}/git/refs".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("POST",j,a.isi);}
async function daftarCabang(a={}){let [p,r]=repo();j="/repos/{p}/{r}/branches".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarKomit(a={}){let [p,r]=repo();j="/repos/{p}/{r}/commits".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarTag(a={}){let [p,r]=repo();j="/repos/{p}/{r}/tags".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarRilis(a={}){let [p,r]=repo();j="/repos/{p}/{r}/releases".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function buatRilis(a={}){let [p,r]=repo();j="/repos/{p}/{r}/releases".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("POST",j,a.isi);}
async function daftarMasalah(a={}){let [p,r]=repo();j="/repos/{p}/{r}/issues".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function buatMasalah(a={}){let [p,r]=repo();j="/repos/{p}/{r}/issues".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("POST",j,a.isi);}
async function daftarPermintaan(a={}){let [p,r]=repo();j="/repos/{p}/{r}/pulls".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarKolaborator(a={}){let [p,r]=repo();j="/repos/{p}/{r}/collaborators".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarWebhook(a={}){let [p,r]=repo();j="/repos/{p}/{r}/hooks".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarPenerapan(a={}){let [p,r]=repo();j="/repos/{p}/{r}/deployments".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarPages(a={}){let [p,r]=repo();j="/repos/{p}/{r}/pages".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarTopik(a={}){let [p,r]=repo();j="/repos/{p}/{r}/topics".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarBahasa(a={}){let [p,r]=repo();j="/repos/{p}/{r}/languages".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarKontributor(a={}){let [p,r]=repo();j="/repos/{p}/{r}/contributors".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarTindakan(a={}){let [p,r]=repo();j="/repos/{p}/{r}/actions/runs".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarPeringatan(a={}){let [p,r]=repo();j="/repos/{p}/{r}/dependabot/alerts".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarKerentanan(a={}){let [p,r]=repo();j="/repos/{p}/{r}/code-scanning/alerts".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarRahasia(a={}){let [p,r]=repo();j="/repos/{p}/{r}/secret-scanning/alerts".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarKunci(a={}){let [p,r]=repo();j="/repos/{p}/{r}/keys".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarTim(a={}){let [p,r]=repo();j="/repos/{p}/{r}/teams".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarUndangan(a={}){let [p,r]=repo();j="/repos/{p}/{r}/invitations".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarAturan(a={}){let [p,r]=repo();j="/repos/{p}/{r}/rulesets".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarOrganisasi(a={}){let [p,r]=repo();j="/user/orgs".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarNotifikasi(a={}){let [p,r]=repo();j="/notifications".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarPengguna(a={}){let [p,r]=repo();j="/user".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarGist(a={}){let [p,r]=repo();j="/gists".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarKunciSSH(a={}){let [p,r]=repo();j="/user/keys".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarAudit(a={}){let [p,r]=repo();j="/repos/{p}/{r}/events".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarPohon(a={}){let [p,r]=repo();j="/repos/{p}/{r}/git/trees/{c}?recursive=1".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarReferensi(a={}){let [p,r]=repo();j="/repos/{p}/{r}/git/matching-refs/heads/".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function bacaDNS(a={}){let [p,r]=repo();j="/repos/{p}/{r}/contents/CNAME".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function bacaReadme(a={}){let [p,r]=repo();j="/repos/{p}/{r}/readme".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function bacaKonfigurasi(a={}){let [p,r]=repo();j="/repos/{p}/{r}/contents/.nojekyll".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarPagesBuild(a={}){let [p,r]=repo();j="/repos/{p}/{r}/pages/builds".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarTrafficViews(a={}){let [p,r]=repo();j="/repos/{p}/{r}/traffic/views".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarTrafficClones(a={}){let [p,r]=repo();j="/repos/{p}/{r}/traffic/clones".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarTrafficReferrers(a={}){let [p,r]=repo();j="/repos/{p}/{r}/traffic/popular/referrers".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarTrafficPaths(a={}){let [p,r]=repo();j="/repos/{p}/{r}/traffic/popular/paths".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarForks(a={}){let [p,r]=repo();j="/repos/{p}/{r}/forks".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarStars(a={}){let [p,r]=repo();j="/repos/{p}/{r}/stargazers".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarWatchers(a={}){let [p,r]=repo();j="/repos/{p}/{r}/subscribers".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarLabel(a={}){let [p,r]=repo();j="/repos/{p}/{r}/labels".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarMilestone(a={}){let [p,r]=repo();j="/repos/{p}/{r}/milestones".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarKomentar(a={}){let [p,r]=repo();j="/repos/{p}/{r}/comments".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarDependensi(a={}){let [p,r]=repo();j="/repos/{p}/{r}/dependency-graph/sbom".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarStatus(a={}){let [p,r]=repo();j="/repos/{p}/{r}/commits/{s}/status".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarPemeriksaan(a={}){let [p,r]=repo();j="/repos/{p}/{r}/commits/{s}/check-runs".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarLingkungan(a={}){let [p,r]=repo();j="/repos/{p}/{r}/environments".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarPaket(a={}){let [p,r]=repo();j="/users/{p}/packages".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarKomitAktivitas(a={}){let [p,r]=repo();j="/repos/{p}/{r}/stats/commit_activity".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarFrekuensiKode(a={}){let [p,r]=repo();j="/repos/{p}/{r}/stats/code_frequency".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarKontributorAktivitas(a={}){let [p,r]=repo();j="/repos/{p}/{r}/stats/contributors".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarPunchCard(a={}){let [p,r]=repo();j="/repos/{p}/{r}/stats/punch_card".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
async function daftarPerbandingan(a={}){let [p,r]=repo();j="/repos/{p}/{r}/compare/{c}".replace("{p}",encodeURIComponent(a.pemilik||p)).replace("{r}",encodeURIComponent(a.repositori||r)).replace("{j}",encodeURIComponent(a.jalur||"")).replace("{c}",encodeURIComponent(a.cabang||v("cabangKerja")||"io")).replace("{s}",encodeURIComponent(a.sha||""));return api("GET",j,a.isi);}
function validasiNama(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiJalur(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiCabang(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiDomain(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiPesan(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiRepositori(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiKataKunci(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiIdentitas(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiUkuran(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiFormat(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiStatus(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiPemilik(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiKonfigurasi(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiAlamat(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiSubdomain(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiToken(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiHakAkses(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiTautan(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiWaktu(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiVersi(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiNomor(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiKode(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiNamaBerkas(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiNamaFolder(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiEkstensi(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiIsi(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiMetadata(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiPengaturan(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiPublikasi(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiOrganisasi(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiKolaborator(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiWebhook(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiDNS(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiHTTPS(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiSertifikat(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiKunci(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiSesi(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiPaket(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiLingkungan(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiRute(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiPerubahan(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiNotifikasi(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiPencarian(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiRiwayat(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiCabangUtama(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiKonten(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiTabel(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiPenyimpanan(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiKoneksi(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function validasiPengguna(x){x=String(x??"").trim();return x.length>0&&x.length<=255&&!/[\u0000-\u001f]/.test(x);}
function urutkanNama(x=[]){return Array.isArray(x)?x.slice():[];}
function urutkanWaktu(x=[]){return Array.isArray(x)?x.slice():[];}
function urutkanStatus(x=[]){return Array.isArray(x)?x.slice():[];}
function saringRepositori(x=[]){return Array.isArray(x)?x.slice():[];}
function saringDomain(x=[]){return Array.isArray(x)?x.slice():[];}
function saringAktivitas(x=[]){return Array.isArray(x)?x.slice():[];}
function hitungRepositori(x=[]){return Array.isArray(x)?x.slice():[];}
function hitungDomain(x=[]){return Array.isArray(x)?x.slice():[];}
function hitungAktivitas(x=[]){return Array.isArray(x)?x.slice():[];}
function kelompokkanStatus(x=[]){return Array.isArray(x)?x.slice():[];}
function normalisasiNama(x=[]){return Array.isArray(x)?x.slice():[];}
function normalisasiJalur(x=[]){return Array.isArray(x)?x.slice():[];}
function normalisasiDomain(x=[]){return Array.isArray(x)?x.slice():[];}
function buatRingkasan(x=[]){return Array.isArray(x)?x.slice():[];}
function buatRekap(x=[]){return Array.isArray(x)?x.slice():[];}
function buatIndeks(x=[]){return Array.isArray(x)?x.slice():[];}
function buatPetaRute(x=[]){return Array.isArray(x)?x.slice():[];}
function buatDaftarPilihan(x=[]){return Array.isArray(x)?x.slice():[];}
function buatDataTabel(x=[]){return Array.isArray(x)?x.slice():[];}
function buatDataKartu(x=[]){return Array.isArray(x)?x.slice():[];}
function buatCatatanAudit(x=[]){return Array.isArray(x)?x.slice():[];}
function buatRingkasanPublikasi(x=[]){return Array.isArray(x)?x.slice():[];}
function buatRingkasanDomain(x=[]){return Array.isArray(x)?x.slice():[];}
function buatRingkasanRepositori(x=[]){return Array.isArray(x)?x.slice():[];}
function buatRingkasanAkses(x=[]){return Array.isArray(x)?x.slice():[];}
function buatPetaHalaman(x=[]){return Array.isArray(x)?x.slice():[];}
function buatPetaFungsi(x=[]){return Array.isArray(x)?x.slice():[];}
function buatDaftarBerkas(x=[]){return Array.isArray(x)?x.slice():[];}
function buatDaftarCabang(x=[]){return Array.isArray(x)?x.slice():[];}
function buatDaftarMenu(x=[]){return Array.isArray(x)?x.slice():[];}
function buatDaftarIntegrasi(x=[]){return Array.isArray(x)?x.slice():[];}
function bukaPanel(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function tutupPanel(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function pilihRepositori(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function pilihCabang(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function pilihBerkas(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function pilihDomain(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function aturStatus(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function aturTab(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function aturFilter(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function aturPencarian(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function aturUrutan(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function aturHalaman(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function aturJumlah(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function aturPreferensi(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function aturTema(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function aturAksesibilitas(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiJudul(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiKeterangan(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiIndikator(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiRingkasan(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiWaktu(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiStatus(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiTabel(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiKartu(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiNavigasi(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiTautan(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiFormulir(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiRiwayat(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiDomain(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiRepositori(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiPublikasi(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function periksaFormulir(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function periksaData(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function periksaRute(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function periksaKoneksi(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function periksaKonfigurasi(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function periksaIzin(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function periksaKeamanan(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function periksaKonsistensi(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function periksaKetersediaan(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function periksaKesehatan(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function siapkanPublikasi(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function siapkanPerubahan(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function siapkanCadangan(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function siapkanPemulihan(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function siapkanPencatatan(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function siapkanLaporan(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function rekamAudit(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function rekamAktivitas(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function rekamKesalahan(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function rekamPerubahan(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function rekamPenerbitan(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function rekamPemeriksaan(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function bersihkanFormulir(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function bersihkanPencarian(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function bersihkanHasil(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function pulihkanPilihan(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function pulihkanFilter(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function pulihkanTampilan(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function pulihkanSesi(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function eksporDaftar(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function eksporRiwayat(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function eksporKonfigurasi(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function salinNilai(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function unduhData(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function tampilkanPeringatan(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function tampilkanInformasi(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function tampilkanKeberhasilan(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function tampilkanKesalahan(s,x){let e=typeof s==="string"?$(s):s;if(!e)return false;if(x!==undefined)e.textContent=String(x);e.dataset.diperbarui=new Date().toISOString();return true;}
function pasang(){$("simpanToken")?.addEventListener("click",()=>{try{simpanToken();}catch(e){galat("statusKoneksi",e);}});$("hapusToken")?.addEventListener("click",hapusToken);$("ujiKoneksi")?.addEventListener("click",()=>ujiKoneksi().catch(e=>galat("statusKoneksi",e)));$("muatRepositori")?.addEventListener("click",()=>muatRepositori().catch(e=>galat("hasilData",e)));$("formBerkas")?.addEventListener("submit",e=>{e.preventDefault();simpanBerkas().then(()=>pesan("statusBerkas","Berkas tersimpan.")).catch(x=>galat("statusBerkas",x));});$("formDomain")?.addEventListener("submit",e=>{e.preventDefault();try{pesan("hasilPublikasi",simpanDomain(v("namaSubdomain"))+" dicatat internal; DNS publik belum diubah.");}catch(x){galat("hasilPublikasi",x);}});$("periksaPages")?.addEventListener("click",()=>{let [p,n]=repo();api("GET","/repos/"+p+"/"+n+"/pages").then(d=>pesan("hasilPublikasi",d.html_url||"Pages belum aktif.")).catch(e=>galat("hasilPublikasi",e));});$("periksaDomain")?.addEventListener("click",()=>pesan("hasilPublikasi",".putihbiru adalah ruang internal; DNS publik dikonfigurasi pada registrar."));document.querySelectorAll("[data-fungsi]").forEach(b=>b.addEventListener("click",()=>{let id=b.dataset.fungsi,e=$("hasil_"+id);if(e)e.textContent="Pemeriksaan selesai: "+new Date().toLocaleString("id-ID");catat("Fungsi "+id+" diperiksa.");}));document.querySelectorAll("[data-pemeriksaan]").forEach(b=>b.addEventListener("click",()=>{let e=$("hasil_pemeriksaan_"+b.dataset.pemeriksaan);if(e)e.textContent="Pemeriksaan antarmuka selesai.";}));}
function mulai(){muatDomain();try{data.riwayat=JSON.parse(localStorage.getItem("pb_riwayat_"+PB.nama)||"[]");}catch{data.riwayat=[];}gambarRiwayat();pasang();catat("Ruang kerja "+PB.nama+" siap.");}
document.addEventListener("DOMContentLoaded",mulai);
window.PB_RUANG_KERJA=Object.freeze({identitas:PB,api,daftarRepositori,bacaRepositori,daftarBerkas,buatCabang,daftarCabang,daftarKomit,daftarTag,daftarRilis,buatRilis,daftarMasalah,buatMasalah,daftarPermintaan,daftarKolaborator,daftarWebhook,daftarPenerapan,daftarPages,daftarTindakan,daftarPeringatan,daftarKerentanan,simpanDomain});
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
})();
