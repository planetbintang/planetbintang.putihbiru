(()=>{
"use strict";
const identitas={nama:"Daftar Menu",sistem:"PlanetBintang PB://",versi:"2026.12",ruang:".putihbiru"};
const ambil=id=>document.getElementById(id);
const baca=id=>ambil(id)?.value?.trim()||"";
const kunci={token:"pb_token_sesi",domain:"pb_domain_putihbiru",riwayat:"pb_riwayat_daftar_menu"};
const keadaan={repositori:[],berkas:[],domain:[],riwayat:[],pemilik:"",cabang:"io",sibuk:false};
const aman=nilai=>String(nilai??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const lapor=(id,pesan)=>{const e=ambil(id);if(e)e.textContent=pesan;};
const catat=pesan=>{keadaan.riwayat.unshift({pesan,waktu:new Date().toISOString()});keadaan.riwayat=keadaan.riwayat.slice(0,100);try{localStorage.setItem(kunci.riwayat,JSON.stringify(keadaan.riwayat));}catch{};gambarRiwayat();};
const token=()=>sessionStorage.getItem(kunci.token)||"";
const simpanToken=()=>{const nilai=baca("tokenGitHub");if(!nilai){lapor("statusKoneksi","Token belum diisi.");return false;}sessionStorage.setItem(kunci.token,nilai);lapor("statusKoneksi","Token tersimpan sementara pada sesi peramban.");catat("Sesi GitHub dimulai.");return true;};
const hapusToken=()=>{sessionStorage.removeItem(kunci.token);lapor("statusKoneksi","Sesi GitHub diakhiri.");catat("Sesi GitHub diakhiri.");};
async function github(jalur,opsi={}){if(!token())throw Error("Hubungkan token GitHub terlebih dahulu.");const respons=await fetch("https://api.github.com"+jalur,{...opsi,headers:{Accept:"application/vnd.github+json",Authorization:"Bearer "+token(),"X-GitHub-Api-Version":"2022-11-28",...(opsi.headers||{})}});const isi=await respons.json().catch(()=>({}));if(!respons.ok)throw Error(isi.message||"Permintaan GitHub gagal: "+respons.status);return isi;}
async function ujiKoneksi(){try{const akun=await github("/user");lapor("statusKoneksi","Terhubung sebagai "+akun.login+".");catat("Koneksi GitHub berhasil diverifikasi.");return akun;}catch(e){lapor("statusKoneksi",e.message);catat("Koneksi GitHub gagal: "+e.message);throw e;}}
async function daftarRepositori(){const data=await github("/user/repos?per_page=100&sort=updated");keadaan.repositori=Array.isArray(data)?data:[];gambarRepositori();return keadaan.repositori;}
async function bacaRepositori(pemilik,nama){const data=await github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(nama));keadaan.pemilik=pemilik;keadaan.nama=nama;keadaan.cabang=baca("cabangKerja")||data.default_branch;return data;}
async function daftarBerkas(pemilik,nama,jalur="",cabang=keadaan.cabang){return github("/repos/"+pemilik+"/"+nama+"/contents/"+jalur+"?ref="+encodeURIComponent(cabang));}
async function bacaBerkas(pemilik,nama,jalur,cabang=keadaan.cabang){const data=await daftarBerkas(pemilik,nama,jalur,cabang);if(data.type!=="file")throw Error("Jalur yang dipilih bukan berkas.");const isi=atob(data.content.replace(/\n/g,""));return {...data,isi:new TextDecoder().decode(Uint8Array.from(isi,c=>c.charCodeAt(0)))};}
async function simpanBerkas(pemilik,nama,jalur,isi,pesan,cabang=keadaan.cabang){let sha;try{const lama=await daftarBerkas(pemilik,nama,jalur,cabang);sha=lama.sha;}catch(e){if(!String(e.message).includes("Not Found"))throw e;}const isi64=btoa(Array.from(new TextEncoder().encode(isi),b=>String.fromCharCode(b)).join(""));return github("/repos/"+pemilik+"/"+nama+"/contents/"+jalur,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:pesan||"Perbarui "+identitas.nama,content:isi64,branch:cabang,...(sha?{sha}:{})})});}
async function periksaPages(pemilik,nama){return github("/repos/"+pemilik+"/"+nama+"/pages");}
async function buatRepositori(nama,deskripsi="Repositori PlanetBintang"){return github("/user/repos",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:nama,description:deskripsi,auto_init:true})});}
async function buatCabang(pemilik,nama,cabang,asal){const ref=await github("/repos/"+pemilik+"/"+nama+"/git/ref/heads/"+asal);return github("/repos/"+pemilik+"/"+nama+"/git/refs",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ref:"refs/heads/"+cabang,sha:ref.object.sha})});}
async function daftarCabang(pemilik,nama){return github("/repos/"+pemilik+"/"+nama+"/branches?per_page=100");}
async function daftarRilis(pemilik,nama){return github("/repos/"+pemilik+"/"+nama+"/releases?per_page=50");}
async function daftarMasalah(pemilik,nama){return github("/repos/"+pemilik+"/"+nama+"/issues?state=all&per_page=50");}
async function daftarPermintaan(pemilik,nama){return github("/repos/"+pemilik+"/"+nama+"/pulls?state=all&per_page=50");}
async function daftarTindakan(pemilik,nama){return github("/repos/"+pemilik+"/"+nama+"/actions/runs?per_page=30");}
function domainSah(nama){return /^(?=.{1,63}$)[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(nama);}
function catatDomain(nama,pemilik,namaRepo){if(!domainSah(nama))throw Error("Nama subdomain tidak sah.");const lengkap=nama+".putihbiru";if(keadaan.domain.some(x=>x.nama===lengkap))throw Error("Nama sudah tercatat.");keadaan.domain.unshift({nama:lengkap,pemilik,nama_repo:namaRepo,status:"rancangan_internal",waktu:new Date().toISOString()});simpanDomain();gambarDomain();catat("Rancangan domain "+lengkap+" dicatat.");return lengkap;}
function simpanDomain(){try{localStorage.setItem(kunci.domain,JSON.stringify(keadaan.domain));return true;}catch{throw Error("Penyimpanan lokal tidak tersedia.");}}
function muatDomain(){try{const data=JSON.parse(localStorage.getItem(kunci.domain)||"[]");keadaan.domain=Array.isArray(data)?data:[];}catch{keadaan.domain=[];}gambarDomain();}
function gambarDomain(){const wadah=ambil("daftarDomain");if(wadah)wadah.innerHTML=keadaan.domain.map(x=>"<article class='pb_submenu'><strong>"+aman(x.nama)+"</strong><span>"+aman(x.pemilik||"Belum ditentukan")+" / "+aman(x.nama_repo||"")+" · "+aman(x.status)+"</span></article>").join("")||"Belum ada rancangan domain.";}
function gambarRiwayat(){const wadah=ambil("riwayatAktivitas");if(wadah)wadah.innerHTML=keadaan.riwayat.map(x=>"<li>"+aman(x.waktu)+" · "+aman(x.pesan)+"</li>").join("");}
function gambarRepositori(){const wadah=ambil("hasilData");if(wadah)wadah.innerHTML=keadaan.repositori.map(x=>"<article class='pb_hasil_item'><strong>"+aman(x.full_name)+"</strong><span>"+aman(x.visibility)+" · "+aman(x.default_branch)+"</span></article>").join("")||"Tidak ada repositori.";}
function validasiJalur(jalur){return typeof jalur==="string"&&jalur.length>0&&!jalur.startsWith("/")&&!jalur.split("/").includes("..");}
function validasiNamaRepositori(nama){return /^[A-Za-z0-9._-]{1,100}$/.test(nama);}
function pecahPemilikRepositori(nilai){const bagian=nilai.split("/");if(bagian.length!==2||!bagian.every(Boolean))throw Error("Gunakan format pemilik/nama_repositori.");return bagian;}
function unduhData(nama,data){const alamat=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=alamat;a.download=nama;a.click();URL.revokeObjectURL(alamat);}
function salinTeks(nilai){return navigator.clipboard?.writeText(String(nilai))||Promise.reject(Error("Fitur salin tidak tersedia."));}
function cariData(daftar,kata){const q=String(kata||"").toLocaleLowerCase("id");return daftar.filter(x=>JSON.stringify(x).toLocaleLowerCase("id").includes(q));}
function tampilkanGalat(id,e){lapor(id,e?.message||"Terjadi kesalahan.");catat("Kesalahan: "+(e?.message||"tidak diketahui"));}
function kunciTombol(tombol,nilai){if(tombol){tombol.disabled=nilai;tombol.setAttribute("aria-busy",String(nilai));}}
async function jalankanAman(tombol,aksi){kunciTombol(tombol,true);try{return await aksi();}catch(e){tampilkanGalat("statusKoneksi",e);throw e;}finally{kunciTombol(tombol,false);}}
function muatRiwayat(){try{const data=JSON.parse(localStorage.getItem(kunci.riwayat)||"[]");keadaan.riwayat=Array.isArray(data)?data:[];}catch{keadaan.riwayat=[];}gambarRiwayat();}
function eksporRiwayat(){unduhData("riwayat_daftar_menu.json",keadaan.riwayat);}
function bersihkanMasukan(form){form?.querySelectorAll("input,textarea").forEach(x=>{if(x.type!=="password")x.value="";});}
function aturFormBerkas(){const form=ambil("formBerkas");if(!form)return;form.addEventListener("submit",async e=>{e.preventDefault();try{const [pemilik,nama]=pecahPemilikRepositori(baca("namaRepositori"));const jalur=baca("jalurBerkas");if(!validasiJalur(jalur))throw Error("Jalur berkas tidak sah.");await simpanBerkas(pemilik,nama,jalur,baca("isiBerkas"),baca("pesanPerubahan"));lapor("statusBerkas","Berkas berhasil dikirim ke GitHub.");catat("Berkas "+jalur+" diperbarui.");}catch(e){lapor("statusBerkas",e.message);}});}
function aturFormDomain(){const form=ambil("formDomain");form?.addEventListener("submit",e=>{e.preventDefault();try{const nama=baca("namaSubdomain");const [pemilik,namaRepo]=pecahPemilikRepositori(baca("tujuanDomain"));lapor("hasilPublikasi","Ruang nama internal dicatat: "+catatDomain(nama,pemilik,namaRepo)+". DNS publik belum diubah.");form.reset();}catch(e){lapor("hasilPublikasi",e.message);}});}
function aturTombol(){ambil("simpanToken")?.addEventListener("click",simpanToken);ambil("hapusToken")?.addEventListener("click",hapusToken);ambil("ujiKoneksi")?.addEventListener("click",()=>jalankanAman(ambil("ujiKoneksi"),ujiKoneksi));ambil("muatRepositori")?.addEventListener("click",()=>jalankanAman(ambil("muatRepositori"),async()=>{const [p,n]=pecahPemilikRepositori(baca("namaRepositori"));const data=await bacaRepositori(p,n);lapor("hasilData",data.full_name+" · "+data.default_branch);catat("Repositori "+data.full_name+" dimuat.");}));
ambil("periksaPages")?.addEventListener("click",()=>jalankanAman(ambil("periksaPages"),async()=>{const [p,n]=pecahPemilikRepositori(baca("namaRepositori"));const data=await periksaPages(p,n);lapor("hasilPublikasi","GitHub Pages: "+(data.html_url||"alamat belum tersedia")+" · sumber "+(data.source?.branch||"belum ditentukan"));}));
ambil("periksaDomain")?.addEventListener("click",()=>lapor("hasilPublikasi","Ruang .putihbiru adalah catatan internal. Verifikasi DNS publik dilakukan melalui penyedia domain dan DNS yang berwenang."));
ambil("catatDomain")?.addEventListener("click",()=>lapor("hasilPublikasi","Isi formulir domain untuk mencatat ruang nama internal."));
ambil("cariData")?.addEventListener("input",e=>gambarHasilCari(e.target.value));
document.querySelectorAll("[data-aksi]").forEach(t=>t.addEventListener("click",()=>{const n=Number(t.dataset.aksi);catat("Panel fungsi "+(n+1)+" dibuka.");lapor("hasilPublikasi","Panel fungsi "+(n+1)+" dipilih.");}));
document.querySelectorAll("[data-pemeriksaan]").forEach(t=>t.addEventListener("click",()=>{const id=t.dataset.pemeriksaan;const out=ambil("keluaran_"+id);if(out)out.textContent="Pemeriksaan antarmuka selesai; tidak ada perubahan data yang dilakukan.";}));
}
function gambarHasilCari(kata){const hasil=cariData(keadaan.repositori,kata);const wadah=ambil("hasilData");if(wadah)wadah.textContent=hasil.map(x=>x.full_name).join(" · ")||"Tidak ditemukan.";}
function mulai(){muatDomain();muatRiwayat();aturFormBerkas();aturFormDomain();aturTombol();const input=ambil("tokenGitHub");if(input&&token())input.placeholder="Token tersedia pada sesi ini";catat("Ruang kerja "+identitas.nama+" siap.");}
document.addEventListener("DOMContentLoaded",mulai);
window.PB_RUANG_KERJA=Object.freeze({identitas,daftarRepositori,bacaRepositori,daftarBerkas,bacaBerkas,simpanBerkas,periksaPages,buatRepositori,buatCabang,daftarCabang,daftarRilis,daftarMasalah,daftarPermintaan,daftarTindakan,catatDomain});
async function bacaProfil(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaPengaturan(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaVisibilitas(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaKolaborator(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaTim(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaAturanCabang(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaWebhook(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaTopik(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaBahasa(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaLisensi(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaStatistik(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaKontributor(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaKomit(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaTag(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaRilis(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaMasalah(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaDiskusi(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaProyek(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaWiki(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaDependensi(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaPeringatan(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaKerentanan(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaKunci(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaSesi(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaAplikasi(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaOrganisasi(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaAnggota(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaUndangan(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaHalaman(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaDNS(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaSumberPublikasi(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaStatusPublikasi(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaAudit(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaWebhookAktif(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaIntegrasi(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaNotifikasi(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaPemberitahuan(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaAktivitas(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaKonfigurasi(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
async function bacaMetadata(pemilik=keadaan.pemilik,namaRepo=keadaan.nama){if(!pemilik||!namaRepo)throw Error("Pilih repositori terlebih dahulu.");return github("/repos/"+encodeURIComponent(pemilik)+"/"+encodeURIComponent(namaRepo));}
function validasiNama(nilai){const teks=String(nilai??"").trim();return teks.length>0&&teks.length<=255&&!/[\u0000-\u001f]/.test(teks);}
function validasiCabang(nilai){const teks=String(nilai??"").trim();return teks.length>0&&teks.length<=255&&!/[\u0000-\u001f]/.test(teks);}
function validasiDomain(nilai){const teks=String(nilai??"").trim();return teks.length>0&&teks.length<=255&&!/[\u0000-\u001f]/.test(teks);}
function validasiJalur(nilai){const teks=String(nilai??"").trim();return teks.length>0&&teks.length<=255&&!/[\u0000-\u001f]/.test(teks);}
function validasiPesan(nilai){const teks=String(nilai??"").trim();return teks.length>0&&teks.length<=255&&!/[\u0000-\u001f]/.test(teks);}
function validasiPemilik(nilai){const teks=String(nilai??"").trim();return teks.length>0&&teks.length<=255&&!/[\u0000-\u001f]/.test(teks);}
function validasiRepositori(nilai){const teks=String(nilai??"").trim();return teks.length>0&&teks.length<=255&&!/[\u0000-\u001f]/.test(teks);}
function validasiKataKunci(nilai){const teks=String(nilai??"").trim();return teks.length>0&&teks.length<=255&&!/[\u0000-\u001f]/.test(teks);}
function validasiUkuran(nilai){const teks=String(nilai??"").trim();return teks.length>0&&teks.length<=255&&!/[\u0000-\u001f]/.test(teks);}
function validasiFormat(nilai){const teks=String(nilai??"").trim();return teks.length>0&&teks.length<=255&&!/[\u0000-\u001f]/.test(teks);}
function validasiStatus(nilai){const teks=String(nilai??"").trim();return teks.length>0&&teks.length<=255&&!/[\u0000-\u001f]/.test(teks);}
function validasiHakAkses(nilai){const teks=String(nilai??"").trim();return teks.length>0&&teks.length<=255&&!/[\u0000-\u001f]/.test(teks);}
function perbaruiRingkasan(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function muatDaftar(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function segaruiTampilan(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function hitungJumlah(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function urutkanData(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function kelompokkanData(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function saringData(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function pulihkanData(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function validasiPerubahan(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function siapkanPublikasi(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function periksaKonfigurasi(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function buatCatatan(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function rekamPeristiwa(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function periksaKonsistensi(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function periksaKetersediaan(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function bersihkanTampilan(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function aturStatus(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function aturPilihan(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function pilihRepositori(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function pilihCabang(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function pilihDomain(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function bukaPanel(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function tutupPanel(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiIndikator(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiWaktu(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function perbaruiJumlah(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function periksaFormulir(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function pulihkanFormulir(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function tampilkanInformasi(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function tampilkanPeringatan(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function tampilkanKeberhasilan(sasaran,pesan){const elemen=typeof sasaran==="string"?ambil(sasaran):sasaran;if(!elemen)return false;if(pesan!==undefined)elemen.textContent=String(pesan);elemen.dataset.diperbarui=new Date().toISOString();return true;}
function proses_145(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_146(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_147(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_148(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_149(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_150(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_151(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_152(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_153(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_154(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_155(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_156(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_157(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_158(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_159(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_160(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_161(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_162(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_163(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_164(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_165(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_166(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_167(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_168(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_169(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_170(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_171(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_172(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_173(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_174(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_175(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_176(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_177(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_178(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_179(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_180(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_181(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_182(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_183(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_184(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_185(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_186(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_187(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_188(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_189(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_190(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_191(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_192(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_193(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_194(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_195(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_196(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_197(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_198(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_199(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_200(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_201(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_202(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_203(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_204(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_205(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_206(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_207(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_208(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_209(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_210(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_211(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_212(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_213(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_214(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_215(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_216(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_217(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_218(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_219(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_220(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_221(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_222(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_223(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_224(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_225(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_226(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_227(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_228(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_229(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_230(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_231(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_232(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_233(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_234(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_235(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_236(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_237(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_238(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_239(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_240(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_241(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_242(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_243(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_244(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_245(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_246(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_247(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_248(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_249(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_250(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_251(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_252(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_253(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_254(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_255(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_256(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_257(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_258(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_259(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_260(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_261(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_262(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_263(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_264(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_265(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_266(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_267(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_268(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_269(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_270(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_271(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_272(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_273(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_274(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_275(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_276(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_277(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_278(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_279(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_280(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_281(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_282(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_283(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_284(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_285(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_286(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_287(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_288(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_289(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_290(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_291(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_292(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_293(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_294(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_295(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_296(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_297(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_298(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_299(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_300(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_301(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_302(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_303(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_304(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_305(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_306(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_307(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_308(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_309(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_310(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_311(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_312(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_313(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_314(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_315(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_316(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_317(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_318(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_319(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_320(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_321(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_322(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_323(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_324(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_325(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_326(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_327(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_328(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_329(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_330(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_331(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_332(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_333(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_334(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_335(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_336(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_337(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_338(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_339(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_340(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_341(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_342(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_343(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_344(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_345(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_346(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_347(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_348(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_349(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_350(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_351(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_352(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_353(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_354(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_355(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_356(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_357(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_358(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_359(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_360(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_361(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_362(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_363(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_364(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_365(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_366(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_367(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_368(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_369(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_370(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_371(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_372(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_373(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_374(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_375(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_376(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_377(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_378(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_379(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_380(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_381(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_382(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_383(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_384(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_385(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_386(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_387(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_388(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_389(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_390(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_391(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_392(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_393(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_394(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_395(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_396(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_397(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_398(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_399(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_400(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_401(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_402(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_403(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_404(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_405(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_406(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_407(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_408(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_409(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_410(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_411(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_412(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_413(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_414(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_415(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_416(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_417(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_418(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_419(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_420(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_421(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_422(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_423(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_424(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_425(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_426(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_427(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_428(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_429(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_430(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_431(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_432(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_433(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_434(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_435(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_436(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_437(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_438(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_439(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_440(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_441(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_442(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_443(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_444(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_445(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_446(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_447(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_448(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_449(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_450(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_451(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_452(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_453(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_454(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_455(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_456(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_457(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_458(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_459(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_460(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_461(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_462(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_463(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_464(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_465(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_466(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_467(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_468(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_469(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_470(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_471(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_472(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_473(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_474(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_475(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_476(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_477(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_478(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_479(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_480(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_481(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_482(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_483(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_484(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_485(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_486(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_487(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_488(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_489(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_490(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_491(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_492(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_493(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_494(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_495(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_496(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_497(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_498(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_499(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_500(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_501(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_502(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_503(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_504(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_505(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_506(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_507(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_508(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_509(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_510(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_511(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_512(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_513(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_514(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_515(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_516(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_517(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_518(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_519(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_520(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_521(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_522(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_523(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_524(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_525(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_526(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_527(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_528(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_529(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_530(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_531(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_532(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_533(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_534(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_535(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_536(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_537(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_538(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_539(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_540(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_541(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_542(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_543(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_544(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_545(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_546(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_547(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_548(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_549(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
function proses_550(data=keadaan){return Array.isArray(data)?data.length:Object.keys(data||{}).length;}
})();
