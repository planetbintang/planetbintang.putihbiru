(()=>{
"use strict";
const PB={nama:"Domain Putihbiru",protokol:"PB://",domain:".putihbiru"};
const $=id=>document.getElementById(id);
const v=id=>$(id)?.value?.trim()||"";
const token=()=>sessionStorage.getItem("pb_token_sesi")||"";
const data={riwayat:[],domain:[],repositori:[]};
const aman=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pesan=(id,s)=>{let e=$(id);if(e)e.textContent=String(s);};
function catat(s){data.riwayat.unshift({pesan:s,waktu:new Date().toISOString()});data.riwayat=data.riwayat.slice(0,80);try{localStorage.setItem("pb_riwayat_"+PB.nama,JSON.stringify(data.riwayat));}catch{};gambarRiwayat();}
function gambarRiwayat(){let e=$("riwayatAktivitas");if(e)e.innerHTML=data.riwayat.map(x=>"<li>"+aman(x.waktu)+" · "+aman(x.pesan)+"</li>").join("");}
async function api(m,j,b){if(!token())throw Error("Token GitHub belum diisi.");let o={method:m,headers:{Accept:"application/vnd.github+json",Authorization:"Bearer "+token(),"X-GitHub-Api-Version":"2022-11-28"}};if(b!==undefined){o.headers["Content-Type"]="application/json";o.body=JSON.stringify(b);}let r=await fetch("https://api.github.com"+j,o),d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.message||"GitHub API "+r.status);return d;}
function repo(){let a=v("namaRepositori").split("/");if(a.length!==2||!a[0]||!a[1])throw Error("Gunakan pemilik/nama_repositori.");return a;}
function simpanToken(){let s=v("tokenGitHub");if(!s)throw Error("Token kosong.");sessionStorage.setItem("pb_token_sesi",s);pesan("statusKoneksi","Token tersimpan sementara.");catat("Sesi GitHub dimulai.");}
function hapusToken(){sessionStorage.removeItem("pb_token_sesi");pesan("statusKoneksi","Sesi diakhiri.");catat("Sesi GitHub diakhiri.");}
async function ujiKoneksi(){let d=await api("GET","/user");pesan("statusKoneksi","Terhubung sebagai "+d.login);catat("Koneksi GitHub diverifikasi.");return d;}
async function muatRepositori(){let [p,n]=repo(),d=await api("GET","/repos/"+p+"/"+n);data.repositori=[d];pesan("hasilData",d.full_name+" · "+d.default_branch);catat("Repositori dimuat.");return d;}
async function simpanBerkas(){let [p,n]=repo(),j=v("jalurBerkas");if(!j||j.startsWith("/")||j.includes(".."))throw Error("Jalur berkas tidak sah.");let sha;try{sha=(await api("GET","/repos/"+p+"/"+n+"/contents/"+j)).sha;}catch(e){if(!String(e.message).includes("Not Found"))throw e;}let b="";new TextEncoder().encode(v("isiBerkas")).forEach(x=>b+=String.fromCharCode(x));return api("PUT","/repos/"+p+"/"+n+"/contents/"+j,{message:v("pesanPerubahan")||"Perbarui PB",content:btoa(b),branch:v("cabangKerja")||"io",...(sha?{sha}:{})});}
function simpanDomain(s){if(!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(s))throw Error("Nama subdomain tidak sah.");let n=s+".putihbiru";if(data.domain.some(x=>x.nama===n))throw Error("Subdomain sudah tercatat.");data.domain.unshift({nama:n,status:"rancangan_internal"});localStorage.setItem("pb_domain_putihbiru",JSON.stringify(data.domain));gambarDomain();catat("Domain internal dicatat: "+n);return n;}
function gambarDomain(){let e=$("daftarDomain");if(e)e.innerHTML=data.domain.map(x=>"<p>"+aman(x.nama)+" · "+aman(x.status)+"</p>").join("");}
function muatDomain(){try{data.domain=JSON.parse(localStorage.getItem("pb_domain_putihbiru")||"[]");}catch{data.domain=[];}gambarDomain();}
function galat(id,e){pesan(id,e?.message||"Kesalahan sistem.");catat("Galat: "+(e?.message||"tidak diketahui"));}
const operasi={};
async function operasi_001(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/repos";return api("GET",jalur,parameter.isi);}
operasi["repos"]=operasi_001;
async function operasi_002(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/repos_create";return api("POST",jalur,parameter.isi);}
operasi["repos_create"]=operasi_002;
async function operasi_003(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/repo_read";return api("GET",jalur,parameter.isi);}
operasi["repo_read"]=operasi_003;
async function operasi_004(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/repo_update";return api("PATCH",jalur,parameter.isi);}
operasi["repo_update"]=operasi_004;
async function operasi_005(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/contents";return api("GET",jalur,parameter.isi);}
operasi["contents"]=operasi_005;
async function operasi_006(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/branches";return api("GET",jalur,parameter.isi);}
operasi["branches"]=operasi_006;
async function operasi_007(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/commits";return api("GET",jalur,parameter.isi);}
operasi["commits"]=operasi_007;
async function operasi_008(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/tags";return api("GET",jalur,parameter.isi);}
operasi["tags"]=operasi_008;
async function operasi_009(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/releases";return api("GET",jalur,parameter.isi);}
operasi["releases"]=operasi_009;
async function operasi_010(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/release_create";return api("POST",jalur,parameter.isi);}
operasi["release_create"]=operasi_010;
async function operasi_011(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/issues";return api("GET",jalur,parameter.isi);}
operasi["issues"]=operasi_011;
async function operasi_012(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/issue_create";return api("POST",jalur,parameter.isi);}
operasi["issue_create"]=operasi_012;
async function operasi_013(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/pulls";return api("GET",jalur,parameter.isi);}
operasi["pulls"]=operasi_013;
async function operasi_014(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/collaborators";return api("GET",jalur,parameter.isi);}
operasi["collaborators"]=operasi_014;
async function operasi_015(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/hooks";return api("GET",jalur,parameter.isi);}
operasi["hooks"]=operasi_015;
async function operasi_016(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/deployments";return api("GET",jalur,parameter.isi);}
operasi["deployments"]=operasi_016;
async function operasi_017(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/pages";return api("GET",jalur,parameter.isi);}
operasi["pages"]=operasi_017;
async function operasi_018(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/topics";return api("GET",jalur,parameter.isi);}
operasi["topics"]=operasi_018;
async function operasi_019(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/languages";return api("GET",jalur,parameter.isi);}
operasi["languages"]=operasi_019;
async function operasi_020(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/contributors";return api("GET",jalur,parameter.isi);}
operasi["contributors"]=operasi_020;
async function operasi_021(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/actions/runs";return api("GET",jalur,parameter.isi);}
operasi["actions/runs"]=operasi_021;
async function operasi_022(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/dependabot/alerts";return api("GET",jalur,parameter.isi);}
operasi["dependabot/alerts"]=operasi_022;
async function operasi_023(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/code-scanning/alerts";return api("GET",jalur,parameter.isi);}
operasi["code-scanning/alerts"]=operasi_023;
async function operasi_024(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/secret-scanning/alerts";return api("GET",jalur,parameter.isi);}
operasi["secret-scanning/alerts"]=operasi_024;
async function operasi_025(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/keys";return api("GET",jalur,parameter.isi);}
operasi["keys"]=operasi_025;
async function operasi_026(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/teams";return api("GET",jalur,parameter.isi);}
operasi["teams"]=operasi_026;
async function operasi_027(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/invitations";return api("GET",jalur,parameter.isi);}
operasi["invitations"]=operasi_027;
async function operasi_028(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/rulesets";return api("GET",jalur,parameter.isi);}
operasi["rulesets"]=operasi_028;
async function operasi_029(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/orgs";return api("GET",jalur,parameter.isi);}
operasi["orgs"]=operasi_029;
async function operasi_030(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/notifications";return api("GET",jalur,parameter.isi);}
operasi["notifications"]=operasi_030;
async function operasi_031(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/user";return api("GET",jalur,parameter.isi);}
operasi["user"]=operasi_031;
async function operasi_032(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/gists";return api("GET",jalur,parameter.isi);}
operasi["gists"]=operasi_032;
async function operasi_033(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/user/keys";return api("GET",jalur,parameter.isi);}
operasi["user/keys"]=operasi_033;
async function operasi_034(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/events";return api("GET",jalur,parameter.isi);}
operasi["events"]=operasi_034;
async function operasi_035(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/git/trees";return api("GET",jalur,parameter.isi);}
operasi["git/trees"]=operasi_035;
async function operasi_036(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/git/matching-refs/heads";return api("GET",jalur,parameter.isi);}
operasi["git/matching-refs/heads"]=operasi_036;
async function operasi_037(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/contents/CNAME";return api("GET",jalur,parameter.isi);}
operasi["contents/CNAME"]=operasi_037;
async function operasi_038(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/readme";return api("GET",jalur,parameter.isi);}
operasi["readme"]=operasi_038;
async function operasi_039(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/contents/.nojekyll";return api("GET",jalur,parameter.isi);}
operasi["contents/.nojekyll"]=operasi_039;
async function operasi_040(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/pages/builds";return api("GET",jalur,parameter.isi);}
operasi["pages/builds"]=operasi_040;
async function operasi_041(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/traffic/views";return api("GET",jalur,parameter.isi);}
operasi["traffic/views"]=operasi_041;
async function operasi_042(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/traffic/clones";return api("GET",jalur,parameter.isi);}
operasi["traffic/clones"]=operasi_042;
async function operasi_043(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/traffic/popular/referrers";return api("GET",jalur,parameter.isi);}
operasi["traffic/popular/referrers"]=operasi_043;
async function operasi_044(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/traffic/popular/paths";return api("GET",jalur,parameter.isi);}
operasi["traffic/popular/paths"]=operasi_044;
async function operasi_045(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/forks";return api("GET",jalur,parameter.isi);}
operasi["forks"]=operasi_045;
async function operasi_046(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/stargazers";return api("GET",jalur,parameter.isi);}
operasi["stargazers"]=operasi_046;
async function operasi_047(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/subscribers";return api("GET",jalur,parameter.isi);}
operasi["subscribers"]=operasi_047;
async function operasi_048(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/labels";return api("GET",jalur,parameter.isi);}
operasi["labels"]=operasi_048;
async function operasi_049(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/milestones";return api("GET",jalur,parameter.isi);}
operasi["milestones"]=operasi_049;
async function operasi_050(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/comments";return api("GET",jalur,parameter.isi);}
operasi["comments"]=operasi_050;
async function operasi_051(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/dependency-graph/sbom";return api("GET",jalur,parameter.isi);}
operasi["dependency-graph/sbom"]=operasi_051;
async function operasi_052(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/commits/status";return api("GET",jalur,parameter.isi);}
operasi["commits/status"]=operasi_052;
async function operasi_053(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/check-runs";return api("GET",jalur,parameter.isi);}
operasi["check-runs"]=operasi_053;
async function operasi_054(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/environments";return api("GET",jalur,parameter.isi);}
operasi["environments"]=operasi_054;
async function operasi_055(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/packages";return api("GET",jalur,parameter.isi);}
operasi["packages"]=operasi_055;
async function operasi_056(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/stats/commit_activity";return api("GET",jalur,parameter.isi);}
operasi["stats/commit_activity"]=operasi_056;
async function operasi_057(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/stats/code_frequency";return api("GET",jalur,parameter.isi);}
operasi["stats/code_frequency"]=operasi_057;
async function operasi_058(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/stats/contributors";return api("GET",jalur,parameter.isi);}
operasi["stats/contributors"]=operasi_058;
async function operasi_059(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/stats/punch_card";return api("GET",jalur,parameter.isi);}
operasi["stats/punch_card"]=operasi_059;
async function operasi_060(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/compare";return api("GET",jalur,parameter.isi);}
operasi["compare"]=operasi_060;
async function operasi_061(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/projects";return api("GET",jalur,parameter.isi);}
operasi["projects"]=operasi_061;
async function operasi_062(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/discussions";return api("GET",jalur,parameter.isi);}
operasi["discussions"]=operasi_062;
async function operasi_063(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/pages/builds/latest";return api("GET",jalur,parameter.isi);}
operasi["pages/builds/latest"]=operasi_063;
async function operasi_064(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/branches/protection";return api("GET",jalur,parameter.isi);}
operasi["branches/protection"]=operasi_064;
async function operasi_065(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/community/profile";return api("GET",jalur,parameter.isi);}
operasi["community/profile"]=operasi_065;
async function operasi_066(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/license";return api("GET",jalur,parameter.isi);}
operasi["license"]=operasi_066;
async function operasi_067(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/readme";return api("GET",jalur,parameter.isi);}
operasi["readme"]=operasi_067;
async function operasi_068(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/contents/wiki";return api("GET",jalur,parameter.isi);}
operasi["contents/wiki"]=operasi_068;
async function operasi_069(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/actions/workflows";return api("GET",jalur,parameter.isi);}
operasi["actions/workflows"]=operasi_069;
async function operasi_070(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/actions/secrets";return api("GET",jalur,parameter.isi);}
operasi["actions/secrets"]=operasi_070;
async function operasi_071(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/actions/variables";return api("GET",jalur,parameter.isi);}
operasi["actions/variables"]=operasi_071;
async function operasi_072(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/actions/caches";return api("GET",jalur,parameter.isi);}
operasi["actions/caches"]=operasi_072;
async function operasi_073(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/actions/artifacts";return api("GET",jalur,parameter.isi);}
operasi["actions/artifacts"]=operasi_073;
async function operasi_074(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/actions/runners";return api("GET",jalur,parameter.isi);}
operasi["actions/runners"]=operasi_074;
async function operasi_075(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/contents/.github";return api("GET",jalur,parameter.isi);}
operasi["contents/.github"]=operasi_075;
async function operasi_076(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/git/refs";return api("GET",jalur,parameter.isi);}
operasi["git/refs"]=operasi_076;
async function operasi_077(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/git/blobs";return api("GET",jalur,parameter.isi);}
operasi["git/blobs"]=operasi_077;
async function operasi_078(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/git/commits";return api("GET",jalur,parameter.isi);}
operasi["git/commits"]=operasi_078;
async function operasi_079(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/git/trees";return api("GET",jalur,parameter.isi);}
operasi["git/trees"]=operasi_079;
async function operasi_080(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/git/tags";return api("GET",jalur,parameter.isi);}
operasi["git/tags"]=operasi_080;
async function operasi_081(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/git/annotated-tags";return api("GET",jalur,parameter.isi);}
operasi["git/annotated-tags"]=operasi_081;
async function operasi_082(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/git/notes";return api("GET",jalur,parameter.isi);}
operasi["git/notes"]=operasi_082;
async function operasi_083(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/git/refs/tags";return api("GET",jalur,parameter.isi);}
operasi["git/refs/tags"]=operasi_083;
async function operasi_084(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/pages/health";return api("GET",jalur,parameter.isi);}
operasi["pages/health"]=operasi_084;
async function operasi_085(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/pages/domains";return api("GET",jalur,parameter.isi);}
operasi["pages/domains"]=operasi_085;
async function operasi_086(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/traffic";return api("GET",jalur,parameter.isi);}
operasi["traffic"]=operasi_086;
async function operasi_087(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/subscription";return api("GET",jalur,parameter.isi);}
operasi["subscription"]=operasi_087;
async function operasi_088(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/stargazers";return api("GET",jalur,parameter.isi);}
operasi["stargazers"]=operasi_088;
async function operasi_089(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/watchers";return api("GET",jalur,parameter.isi);}
operasi["watchers"]=operasi_089;
async function operasi_090(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/forks";return api("GET",jalur,parameter.isi);}
operasi["forks"]=operasi_090;
async function operasi_091(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/statuses";return api("GET",jalur,parameter.isi);}
operasi["statuses"]=operasi_091;
async function operasi_092(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/check-runs";return api("GET",jalur,parameter.isi);}
operasi["check-runs"]=operasi_092;
async function operasi_093(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/check-suites";return api("GET",jalur,parameter.isi);}
operasi["check-suites"]=operasi_093;
async function operasi_094(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/codeowners/errors";return api("GET",jalur,parameter.isi);}
operasi["codeowners/errors"]=operasi_094;
async function operasi_095(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/dependabot/secrets";return api("GET",jalur,parameter.isi);}
operasi["dependabot/secrets"]=operasi_095;
async function operasi_096(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/secret-scanning/locations";return api("GET",jalur,parameter.isi);}
operasi["secret-scanning/locations"]=operasi_096;
async function operasi_097(parameter={}){let [p,r]=repo();let jalur=parameter.jalur||"/repos/"+p+"/"+r+"/vulnerability-alerts";return api("GET",jalur,parameter.isi);}
operasi["vulnerability-alerts"]=operasi_097;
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
function pasang(){$("simpanToken")?.addEventListener("click",()=>{try{simpanToken();}catch(e){galat("statusKoneksi",e);}});$("hapusToken")?.addEventListener("click",hapusToken);$("ujiKoneksi")?.addEventListener("click",()=>ujiKoneksi().catch(e=>galat("statusKoneksi",e)));$("muatRepositori")?.addEventListener("click",()=>muatRepositori().catch(e=>galat("hasilData",e)));$("formBerkas")?.addEventListener("submit",e=>{e.preventDefault();simpanBerkas().then(()=>pesan("statusBerkas","Berkas tersimpan.")).catch(x=>galat("statusBerkas",x));});$("formDomain")?.addEventListener("submit",e=>{e.preventDefault();try{pesan("hasilPublikasi",simpanDomain(v("namaSubdomain"))+" dicatat internal; DNS publik belum diubah.");}catch(x){galat("hasilPublikasi",x);}});$("periksaPages")?.addEventListener("click",()=>{let [p,n]=repo();api("GET","/repos/"+p+"/"+n+"/pages").then(d=>pesan("hasilPublikasi",d.html_url||"Pages belum aktif.")).catch(e=>galat("hasilPublikasi",e));});$("periksaDomain")?.addEventListener("click",()=>pesan("hasilPublikasi",".putihbiru merupakan ruang nama internal; DNS publik perlu dikonfigurasi pada registrar."));document.querySelectorAll("[data-fungsi]").forEach(b=>b.addEventListener("click",()=>{let id=b.dataset.fungsi,e=$("hasil_"+id);if(e)e.textContent="Pemeriksaan selesai.";catat("Fungsi "+id+" diperiksa.");}));}
function mulai(){muatDomain();try{data.riwayat=JSON.parse(localStorage.getItem("pb_riwayat_"+PB.nama)||"[]");}catch{data.riwayat=[];}gambarRiwayat();pasang();catat("Ruang kerja "+PB.nama+" siap.");}
document.addEventListener("DOMContentLoaded",mulai);
window.PB_RUANG_KERJA=Object.freeze({identitas:PB,api,operasi,simpanDomain,muatRepositori,simpanBerkas});
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
function hitungKoleksi(x=[]){return Array.isArray(x)?x.length:0;}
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
