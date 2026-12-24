(()=>{"use strict";
const daftar=[
["acct_sys","ACCT+SYS","Pusat penyimpanan aset dan valuasi ekosistem PlanetBintang.",["ACCT STORAGE CENTER","VALUASI EKOSISTEM"]],
["beranda","Beranda","Dasbor dan aktivitas utama.",["Ringkasan aktivitas","Umpan aktivitas","Pemberitahuan terbaru","Repositori terbaru","Rekomendasi repositori","Pintasan sistem"]],
["repositori","Repositori","Pengelolaan repositori dan sumber kode.",["Semua repositori","Repositori publik","Repositori privat","Repositori internal","Repositori fork","Repositori berbintang","Repositori yang diarsipkan","Kontribusi saya","Impor repositori","Buat repositori baru"]],
["kode","Kode","Isi dan riwayat sumber kode.",["Daftar berkas","Daftar folder","Cabang","Tag","Riwayat commit","Riwayat perubahan","README","Lisensi","Buat berkas","Unggah berkas","Unduh repositori","Pencarian kode","Riwayat direktori"]],
["masalah","Masalah","Pelacakan tugas, kesalahan, dan usulan.",["Semua masalah","Masalah terbuka","Masalah tertutup","Ditugaskan kepada saya","Dibuat oleh saya","Label","Milestone","Penanggung jawab","Filter masalah","Template masalah","Formulir masalah","Komentar","Riwayat aktivitas"]],
["permintaan_tarik","Permintaan Tarik","Tinjauan dan penggabungan perubahan kode.",["Semua permintaan tarik","Permintaan terbuka","Permintaan tertutup","Permintaan draf","Ditugaskan kepada saya","Menunggu tinjauan","Tinjauan kode","Perbandingan perubahan","Berkas yang berubah","Pemeriksaan otomatis","Konflik penggabungan","Gabungkan perubahan"]],
["tindakan","Tindakan","Otomatisasi pembangunan dan penerapan.",["Semua alur kerja","Riwayat pelaksanaan","Alur kerja aktif","Alur kerja gagal","Alur kerja berhasil","Pelaksanaan manual","Log pelaksanaan","Pekerjaan","Langkah pekerjaan","Artefak","Lingkungan","Rahasia","Variabel","Cache","Persetujuan penerapan","Pengaturan tindakan"]],
["proyek","Proyek","Perencanaan dan pelacakan pekerjaan.",["Semua proyek","Proyek repositori","Papan proyek","Tampilan tabel","Peta jalan","Item proyek","Masalah proyek","Permintaan tarik proyek","Bidang khusus","Status","Prioritas","Penanggung jawab","Tenggat waktu","Filter","Otomatisasi","Analisis proyek"]],
["diskusi","Diskusi","Ruang tanya jawab dan kolaborasi.",["Semua diskusi","Pengumuman","Tanya jawab","Ide","Polling","Diskusi umum","Kategori diskusi","Diskusi yang diikuti","Diskusi disematkan","Jawaban diterima","Komentar","Moderasi diskusi"]],
["wiki_dokumentasi","Wiki dan Dokumentasi","Pusat pengetahuan dan panduan.",["Halaman utama","Semua halaman","Halaman baru","Riwayat perubahan","Revisi halaman","Panduan penggunaan","Referensi sistem","Pengaturan wiki"]],
["keamanan","Keamanan","Perlindungan kode dan dependensi.",["Ikhtisar keamanan","Pemberitahuan keamanan","Dependensi","Grafik dependensi","Peringatan dependensi","Dependabot","Pemindaian kode","Analisis kode","Rahasia terdeteksi","Pemindaian rahasia","Kebijakan keamanan","Pelaporan kerentanan","Peringatan privat","Pengaturan keamanan"]],
["wawasan","Wawasan","Analisis kontribusi dan aktivitas repositori.",["Grafik kontribusi","Kontributor","Aktivitas commit","Frekuensi kode","Jaringan repositori","Fork","Lalu lintas","Pengunjung","Klon repositori","Situs perujuk","Konten populer","Statistik komunitas"]],
["organisasi_tim","Organisasi dan Tim","Pengelolaan organisasi, anggota, dan akses.",["Dasbor organisasi","Aktivitas organisasi","Repositori organisasi","Anggota organisasi","Pemilik organisasi","Semua tim","Buat tim","Anggota tim","Subtim","Repositori tim","Izin tim","Peran organisasi","Audit log","Kebijakan organisasi","Penagihan organisasi"]],
["integrasi_aplikasi","Integrasi dan Aplikasi","Konektor, aplikasi, dan layanan pengembang.",["Aplikasi terpasang","Aplikasi GitHub","Marketplace","Aplikasi OAuth","Webhook","Kunci penerapan","API repositori","Token akses pribadi","Integrasi pihak ketiga","Ekstensi","Konektor"]],
["pengaturan","Pengaturan","Konfigurasi akun, repositori, dan sistem.",["Pengaturan umum","Nama dan deskripsi","Visibilitas repositori","Cabang bawaan","Aturan repositori","Perlindungan cabang","Kolaborator","Tim dan peran","Webhook","Kunci penerapan","Aplikasi GitHub","Tindakan","Lingkungan","Halaman GitHub","Domain khusus","HTTPS","Keamanan","Akses akun","Profil pengguna","Email","Autentikasi dua faktor","Kunci SSH dan GPG","Penagihan","Pemberitahuan","Ekspor data","Transfer repositori","Arsip repositori","Hapus repositori"]]
];
const parameter=new URLSearchParams(location.search);
const kunci=parameter.get("menu")||"Beranda";
const fitur=parameter.get("fitur")||"Ringkasan aktivitas";
const pathBerkas=parameter.get("path");
const cabangBerkas=parameter.get("cabang")||"io";
const grup=daftar.find(x=>x[1]===kunci||x[0]===kunci)||daftar[0];
const nama=grup[1],repo="planetbintang/planetbintang.putihbiru";
const api="https://api.github.com/repos/"+repo;
const $=id=>document.getElementById(id);
const isi=$("konten_sistem");
const aman=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const urlFitur=(m,f)=>"sistem.html?menu="+encodeURIComponent(m)+"&fitur="+encodeURIComponent(f);
const kategori=({"Repositori":"repositori","Kode":"kode","Masalah":"masalah","Permintaan Tarik":"tarik","Tindakan":"tindakan","Proyek":"proyek","Diskusi":"diskusi","Wiki dan Dokumentasi":"wiki","Keamanan":"keamanan","Wawasan":"wawasan","Organisasi dan Tim":"organisasi","Integrasi dan Aplikasi":"integrasi","Pengaturan":"pengaturan","ACCT+SYS":"acct_sys","Beranda":"beranda"})[nama]||"umum";
const panelNama=({repositori:"Repositori",kode:"Sumber kode",masalah:"Pelacakan masalah",tarik:"Permintaan tarik",tindakan:"Otomatisasi",proyek:"Pengelolaan proyek",diskusi:"Diskusi",wiki:"Dokumentasi",keamanan:"Keamanan sistem",wawasan:"Analisis aktivitas",organisasi:"Organisasi dan tim",integrasi:"Integrasi sistem",pengaturan:"Konfigurasi sistem",acct_sys:"Akun, valuasi, penyimpanan, dan infrastruktur",beranda:"Aktivitas PlanetBintang"})[kategori];
const endpoint=({repositori:"",kode:"",masalah:"issues",tarik:"pulls",tindakan:"actions/workflows",proyek:"projects",diskusi:"discussions",wiki:"",keamanan:"",wawasan:"commits",organisasi:"",integrasi:"",pengaturan:"",acct_sys:""})[kategori];
let dataAktual=[];
$("judul").textContent=fitur;
$("uraian").textContent=grup[2]+" Ruang kerja ini menampilkan fungsi dan data yang berkaitan dengan "+fitur.toLocaleLowerCase("id")+".";
$("jalur_menu").textContent=nama;
$("jejak_fitur").textContent=fitur;
document.title=fitur+" · "+nama+" · PlanetBintang";
function status(teks){$("status_sistem").textContent=teks}
function metrik(a,b,c){return '<div class="grid_ringkas">'+[a,b,c].map(x=>'<article class="kartu"><small>'+aman(x[0])+'</small><strong>'+aman(x[1])+'</strong><p>'+aman(x[2])+'</p></article>').join("")+"</div>"}
function baris(judul,sub,kanan="Tersedia",tautan=""){const isiBaris='<span><b>'+aman(judul)+'</b><br><small>'+aman(sub)+'</small></span><span class="tag">'+aman(kanan)+'</span>';return tautan?'<a class="baris_data" href="'+aman(tautan)+'">'+isiBaris+"</a>":'<div class="baris_data">'+isiBaris+"</div>"}
function tabel(judul,barisHtml){return '<section class="panel_data"><h2>'+aman(judul)+'</h2><div class="daftar">'+(barisHtml||'<div class="kosong">Belum ada data yang dapat ditampilkan.</div>')+"</div></section>"}
function daftarSubmenu(){return '<label class="pencarian_submenu"><span>⌕</span><input id="cari_submenu" type="search" placeholder="Cari submenu dalam '+aman(nama)+'…" aria-label="Cari submenu"></label><div class="kisi_submenu">'+grup[3].map(f=>'<a class="baris_data" data-submenu="'+aman(f.toLocaleLowerCase("id"))+'" href="'+urlFitur(nama,f)+'"><span>'+aman(f)+'</span><small>Buka ruang kerja →</small></a>').join("")+"</div>"}
function dokumentasiValuasi(){
 const dokumen=[
 ["Dokumentasi legal dan register aset","Inventaris aset, bukti kepemilikan, pemeriksaan legal, pemisahan entitas, 100 acuan penilaian, metode, estimasi, dan rekonsiliasi.","../../../dokumentasi/planetbintang_io/penilaian_aset_dan_valuasi_legal_planetbintang_putihbiru.html"],
 ["Valuasi strategis dan skenario waktu nyata","Target strategis, kebutuhan pendapatan, indikator operasional, arsitektur data, dan gerbang bukti sebelum target dinyatakan.","../../../dokumentasi/planetbintang_io/valuasi_strategis_miliar_dolar_realtime.html"],
 ["Valuasi organisasi PlanetBintang dan PutihBiru","Inventaris repositori, biaya penggantian, paket sistem, 100 parameter pemeriksaan, tingkat kesiapan bukti, dan tahapan audit.","../../../dokumentasi/valuasi_organisasi_planetbintang.html"],
 ["Sistem Valuasi Aset","Register aset dan kewajiban, perhitungan rupiah, rincian harga sistem, kalkulator skenario, pemindaian inventaris, ekspor dan impor cadangan.","../../../sistem_valuasi_aset.html"]
 ];
 const rincian=[
 ["Ringkasan nilai aset","Pisahkan aset yang keberadaannya teramati, aset dengan kepemilikan terverifikasi, dan aset yang telah memiliki dasar nilai moneter. Status belum ditentukan bukan berarti nilai nol."],
 ["Register aset","Kas dan setara kas; piutang dan kontrak; utang dan kewajiban; perangkat keras; domain dan akun digital; perangkat lunak dan repositori; protokol dan runtime; merek; hak cipta; dokumentasi; goodwill."],
 ["Pemeriksaan legal","Verifikasi badan hukum dan pemilik, akta/AHU, NIB dan KBLI, merek DJKI/PDKI, pencipta dan pengalihan hak, lisensi pihak ketiga, registrar domain, PSE/privasi, sengketa, jaminan, serta pembatasan pengalihan."],
 ["Pemisahan entitas","Buat pencatatan PlanetBintang, PutihBiru, dan konsolidasi secara terpisah. Konsolidasi hanya dilakukan jika hubungan kepemilikan atau pengendalian dan hak atas aset terbukti."],
 ["100 acuan dan standar","Dokumentasi mengelompokkan 100 acuan ke dalam kerangka IVS, IFRS/IAS, SPI/KEPI/MAPPI, USPAP/RICS/ASA/AICPA, ISO, WIPO/OECD, metode pasar, pendapatan, biaya, aset tak berwujud, modal, risiko, dan rekonsiliasi."],
 ["Pendekatan pasar","Perusahaan pembanding, transaksi terdahulu, kelipatan EV/Pendapatan, EV/EBITDA, EV/EBIT, P/E, P/BV, serta pembanding lisensi dan royalti."],
 ["Pendekatan pendapatan","DCF, FCFF, FCFE, DDM, kapitalisasi laba atau arus kas, APV, EVA, residual income, serta relief-from-royalty jika data manfaat dapat dibuktikan."],
 ["Pendekatan biaya dan aset","Biaya penggantian atau reproduksi, biaya historis yang dapat dibuktikan, depresiasi, keusangan fungsional/ekonomi, nilai pasar aset, serta kewajiban terkait."],
 ["Aset tak berwujud dan merek","Uji hak, penciptaan, perlindungan, masa manfaat, keteralihan, lisensi, pendapatan yang terkait, tarif royalti, dan risiko hukum."],
 ["Rekonsiliasi dan pengendalian","Hindari penghitungan ganda antara sistem, protokol, runtime, aplikasi, merek, dan hak penggunaan. Bedakan nilai aset, nilai perusahaan, Enterprise Value, dan ekuitas."],
 ["Dokumen untuk nilai rupiah aktual","Bukti kepemilikan dan penciptaan, faktur/biaya, kontrak, laporan keuangan, rekening dan rekonsiliasi, pendapatan, pelanggan, biaya operasi, pajak, utang, lisensi, dan data pembanding."],
 ["Skenario strategis 2027–2031","Proyeksi lima tahun, target USD, kebutuhan pendapatan, kurs, kelipatan, tahapan pengembangan, indikator operasional, dan bukti yang wajib dicapai. Skenario bukan capaian aktual."],
 ["Pembaruan dan jejak audit","Tanggal penilaian, versi data, sumber bukti, asumsi, metode, pihak penilai, tingkat keyakinan, risiko, perubahan, dan alasan revisi dicatat untuk setiap aset."]
 ];
 return '<section class="panel_data dokumentasi_valuasi"><h2>Dokumentasi Valuasi Ekosistem</h2><div class="hasil"><b>Harga satuan per unit penjualan</b><p><strong>Unit produk:</strong> 1 (satu) paket System Package PlanetBintang yang mencakup katalog 1.800.000+ file sistem. <strong>Harga satuan:</strong> belum ditetapkan (Rp —/unit), menunggu verifikasi inventaris, ruang lingkup lisensi/hak yang dialihkan, biaya, dan persetujuan harga. Jumlah paket terjual × harga satuan = nilai penjualan bruto; pajak, diskon, biaya distribusi, dan pengembalian dicatat terpisah.</p><p>Jumlah 1.800.000+ merupakan ringkasan jumlah file yang dinyatakan untuk paket dan harus direkonsiliasi melalui pemindaian inventaris unik, penghapusan duplikasi, serta pemisahan kode aktif, arsip, konfigurasi, dependensi, dan berkas pihak ketiga. Jumlah file bukan dengan sendirinya nilai ekonomi atau bukti kepemilikan.</p></div><div class="hasil"><b>Ringkasan penjualan per unit — 1.800.000+ FILE SYSTEM PACKAGE</b><p>Satu unit penjualan adalah satu paket sistem dengan cakupan dan versi yang didefinisikan dalam kontrak. Setiap transaksi wajib mencatat ID paket, versi/rilis, jumlah file terverifikasi, hak penggunaan atau pengalihan, batas pengguna/perangkat, masa lisensi, dukungan, harga satuan, kuantitas, diskon, pajak, dan tanggal transaksi. Harga satuan ditampilkan sebagai belum ditetapkan sampai disahkan; tidak dibuat angka perkiraan tanpa dasar.</p></div><div class="hasil"><b>Dokumen sumber dan sistem operasional</b><p>Bagian berikut menghubungkan ruang kerja ini dengan dokumentasi lengkap dan sistem register yang sudah tersedia di repositori.</p></div><div class="daftar">'+dokumen.map(x=>'<a class="baris_data" href="'+aman(x[2])+'"><span><b>'+aman(x[0])+'</b><br><small>'+aman(x[1])+'</small></span><span class="tag">BUKA DOKUMEN →</span></a>').join("")+'</div><div class="hasil"><b>Isi dokumentasi yang dimasukkan ke ruang kerja</b></div><div class="daftar">'+rincian.map(x=>baris(x[0],x[1])).join("")+'</div><div class="hasil"><b>Prinsip perhitungan dan pelaporan</b><p>Gunakan pendekatan biaya, pasar, dan pendapatan sesuai karakter aset serta bukti yang tersedia. Tentukan tujuan, tanggal penilaian, basis nilai, ruang lingkup, asumsi, sumber data, dan pihak penilai. Rekonsiliasikan hasil metode dan pisahkan nilai aset, Enterprise Value, serta nilai ekuitas.</p><p>Jangan mengubah target strategis atau kalkulasi otomatis menjadi klaim nilai pasar. Angka rupiah aktual hanya ditetapkan setelah bukti primer, hak kepemilikan, pendapatan, biaya, kewajiban, pembanding, dan metode diverifikasi.</p></div><div class="hasil"><b>Status verifikasi</b><p>Keberadaan kode atau dokumen di repositori hanya membuktikan keberadaan berkas, bukan otomatis kepemilikan hukum, biaya, pendapatan, nilai pasar, atau hak yang dapat dialihkan. Kolom belum ditentukan tidak berarti nol. Penilaian untuk transaksi, pajak, laporan keuangan, pembiayaan, atau sengketa memerlukan penugasan profesional sesuai tujuan penggunaan.</p></div></section>';
}
function ringkasan(){
 if(pathBerkas){tampilkanBerkas();return}
 isi.innerHTML=metrik(["Kelompok menu",nama,"Sistem utama PlanetBintang"],["Submenu",grup[3].length,"Ruang kerja dalam kelompok ini"],["Fitur aktif",fitur,"Halaman yang sedang dibuka"])+(kategori==="acct_sys"&&fitur.toLocaleLowerCase("id")==="valuasi ekosistem"?dokumentasiValuasi():"")+tabel(panelNama,baris(fitur,"Ruang kerja aktif","Aktif")+baris("Sumber data","Repositori planetbintang/planetbintang.putihbiru","Baca publik")+baris("Akses perubahan","Memerlukan autentikasi dan izin yang sah","Dilindungi"))+tabel("Seluruh submenu "+nama,daftarSubmenu())+'<div class="aksi"><button class="tombol primer" id="muat_data" type="button">Muat data layanan</button><button class="tombol" id="buka_data" type="button">Lihat data layanan</button><button class="tombol" id="buka_pengelolaan" type="button">Buka pengelolaan</button></div>';
 $("muat_data").addEventListener("click",muatData);
 $("buka_data").addEventListener("click",()=>tab("data"));
 $("buka_pengelolaan").addEventListener("click",()=>tab("pengelolaan"));
 const cari=$("cari_submenu");
 cari.addEventListener("input",()=>{const q=cari.value.toLocaleLowerCase("id");isi.querySelectorAll("[data-submenu]").forEach(x=>x.hidden=!x.dataset.submenu.includes(q))});
}
function tab(k){
 document.querySelectorAll("[data_tab]").forEach(b=>{const aktif=b.getAttribute("data_tab")===k;b.classList.toggle("aktif",aktif);b.setAttribute("aria-selected",String(aktif))});
 if(k==="ringkasan")ringkasan();
 else if(k==="data")muatData();
 else if(k==="aktivitas")muatAktivitas();
 else if(k==="pengelolaan")isi.innerHTML=formulir();
 else isi.innerHTML=tabel("Panduan "+fitur,baris("Tujuan",grup[2])+baris("Ruang lingkup",fitur+" pada "+nama)+baris("Navigasi","Seluruh halaman berada dalam PlanetBintang","Internal")+baris("Keamanan","Operasi tulis memerlukan layanan server terautentikasi","Wajib")+baris("Penyimpanan rancangan","Data rancangan tersimpan pada peramban perangkat ini","Lokal"));
}
function formulir(){
 let bidang=kategori==="repositori"?[["Nama repositori","nama","text"],["Deskripsi","deskripsi","text"],["Visibilitas","visibilitas","select"]]:kategori==="masalah"?[["Judul masalah","judul","text"],["Label","label","text"],["Uraian","uraian","textarea"]]:kategori==="kode"?[["Jalur berkas","nama","text"],["Cabang","cabang","text"],["Isi berkas","isi","textarea"]]:[["Nama "+fitur.toLocaleLowerCase("id"),"nama","text"],["Keterangan","keterangan","textarea"]];
 return '<section class="panel_data"><h2>Pengelolaan '+aman(fitur)+'</h2><form class="formulir" id="form_aksi">'+bidang.map(f=>'<label class="'+(f[2]==="textarea"?"lebar":"")+'">'+aman(f[0])+(f[2]==="textarea"?'<textarea name="'+f[1]+'" placeholder="Masukkan '+aman(f[0].toLocaleLowerCase("id"))+'"></textarea>':f[2]==="select"?'<select name="'+f[1]+'"><option value="public">Publik</option><option value="private">Privat</option></select>':'<input name="'+f[1]+'" required placeholder="'+aman(f[0])+'">')+"</label>").join("")+'<div class="lebar"><button class="tombol primer" type="submit">Simpan rancangan</button> <span class="tag">Penyimpanan lokal perangkat</span></div></form><div class="hasil" id="hasil_aksi" role="status">Rancangan belum dikirim ke repositori. Operasi tulis memerlukan autentikasi server PlanetBintang.</div></section>';
}
async function ambil(url){const r=await fetch(url,{headers:{Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"},cache:"no-store"});if(r.status===204)return {status:204};if(!r.ok){let rincian="";try{const d=await r.json();rincian=d.message||""}catch{}throw Error("Layanan data menjawab "+r.status+(rincian?" · "+rincian:""))}const tipe=r.headers.get("content-type")||"";if(!tipe.includes("json"))return {status:r.status,pesan:"Layanan tidak mengirim data JSON."};return r.json()}
function susunBaris(arr){return arr.map(x=>{const judul=x.name||x.title||x.path||x.full_name||x.sha||"Data layanan";const keterangan=x.description||x.commit?.message||x.state||x.path||"Data diterima";const waktu=x.updated_at||x.created_at||x.commit?.author?.date;const label=x.state||x.visibility||(waktu?new Date(waktu).toLocaleDateString("id-ID"):"Tersedia");const tujuan=x.path?"./sistem.html?menu=Kode&fitur=Daftar%20berkas&path="+encodeURIComponent(x.path)+"&cabang=io":"";return baris(judul,String(keterangan).split("\n")[0].slice(0,160),label,tujuan)}).join("")}
async function muatData(){
 isi.innerHTML='<div class="memuat" role="status">Mengambil data layanan PlanetBintang…</div>';
 try{
  let url="";
  const namaFitur=fitur.toLocaleLowerCase("id");
  if(kategori==="repositori"){
   if(namaFitur.includes("privat")||namaFitur.includes("internal"))url="";
   else if(namaFitur.includes("berbintang"))url="https://api.github.com/users/planetbintang/starred?per_page=100";
   else url="https://api.github.com/users/planetbintang/repos?type=all&per_page=100&sort=updated";
  }
  else if(kategori==="masalah")url=api+"/issues?state="+(namaFitur.includes("tertutup")?"closed":"open")+"&per_page=50";
  else if(kategori==="tarik")url=api+"/pulls?state="+(namaFitur.includes("tertutup")?"closed":"open")+"&per_page=50";
  else if(kategori==="kode"){
   if(namaFitur.includes("cabang"))url=api+"/branches?per_page=100";
   else if(namaFitur.includes("tag"))url=api+"/tags?per_page=100";
   else if(namaFitur.includes("commit")||namaFitur.includes("perubahan"))url=api+"/commits?per_page=50";
   else if(namaFitur.includes("readme"))url=api+"/readme?ref=io";
   else if(namaFitur.includes("lisensi"))url=api+"/license";
   else if(namaFitur.includes("folder")||namaFitur.includes("berkas")||namaFitur.includes("direktori"))url=api+"/contents?ref=io";
  }
  else if(kategori==="tindakan")url=api+"/actions/workflows?per_page=50";
  else if(kategori==="proyek")url=api+"/milestones?state=all&per_page=50";
  else if(kategori==="diskusi")url=api+"/discussions?per_page=50";
  else if(kategori==="wiki")url=api+"/git/trees/io?recursive=1";
  else if(kategori==="keamanan")url=api+"/git/trees/io?recursive=1";
  else if(kategori==="organisasi")url=api+"/contributors?per_page=100";
  else if(kategori==="integrasi")url=api+"/hooks?per_page=100";
  else if(kategori==="beranda")url=api+"/events?per_page=30";
  else if(kategori==="wawasan")url=api+"/commits?per_page=30";
  else if(kategori==="pengaturan")url=api;
  if(!url){const privat=kategori==="repositori"&&(namaFitur.includes("privat")||namaFitur.includes("internal"));const penjelasan=privat?"Daftar repositori privat dan internal memerlukan autentikasi akun serta izin baca yang sah. Sistem tidak menampilkan data privat melalui akses publik.":"Fitur ini memerlukan konektor khusus atau izin server. Ruang kerja dan navigasi tetap tersedia tanpa menampilkan data yang tidak dapat diverifikasi.";isi.innerHTML=tabel(panelNama,baris(privat?"Autentikasi diperlukan":"Konektor khusus diperlukan",penjelasan,privat?"MEMERLUKAN AKSES":"MENUNGGU KONEKTOR"))+'<p class="hasil">Tidak ada perubahan yang dikirim ke repositori.</p>';status(privat?"AUTENTIKASI DIPERLUKAN":"MENUNGGU KONEKTOR");return}
  const hasil=await ambil(url);
  dataAktual=Array.isArray(hasil)?hasil:(hasil.workflows||hasil.tree||[hasil]);
  if(kategori==="repositori"&&namaFitur.includes("publik"))dataAktual=dataAktual.filter(x=>!x.private);
  if(kategori==="repositori"&&namaFitur.includes("fork"))dataAktual=dataAktual.filter(x=>x.fork);
  if(kategori==="repositori"&&namaFitur.includes("diarsipkan"))dataAktual=dataAktual.filter(x=>x.archived);
  if(kategori==="tarik"&&namaFitur.includes("draf"))dataAktual=dataAktual.filter(x=>x.draft);
  if(kategori==="wiki")dataAktual=dataAktual.filter(x=>/\.md$/i.test(x.path||"")||/(^|\/)(dokumentasi|docs)(\/|$)/i.test(x.path||""));
  if(kategori==="keamanan")dataAktual=dataAktual.filter(x=>/(^|\/)(security\.md|codeowners|dependabot\.yml|\.github\/workflows\/)/i.test(x.path||""));
  isi.innerHTML=metrik(["Jumlah hasil",dataAktual.length,"Data yang diterima"],["Sumber","Layanan GitHub","Pembacaan langsung"],["Tampilan","PlanetBintang","Tetap internal"])+tabel(panelNama,susunBaris(dataAktual))+'<div class="aksi"><button class="tombol" id="muat_ulang" type="button">Muat ulang</button><button class="tombol" id="unduh_data" type="button">Unduh data JSON</button></div>';
  $("muat_ulang").addEventListener("click",muatData);
  $("unduh_data").addEventListener("click",()=>unduh("data_"+grup[0]+".json",JSON.stringify(dataAktual,null,2)));
  status("DATA DITERIMA");
 }catch(e){isi.innerHTML=tabel(panelNama,baris("Data belum dapat dimuat",e.message,"Periksa akses"))+'<p class="hasil">Antarmuka tetap dapat digunakan. Data privat dan operasi tulis memerlukan autentikasi server.</p>';status("DATA TERBATAS")}
}
async function muatAktivitas(){
 isi.innerHTML='<div class="memuat" role="status">Memuat riwayat aktivitas…</div>';
 try{const hasil=await ambil(api+"/commits?per_page=20");isi.innerHTML=tabel("Riwayat perubahan",susunBaris(hasil));status("AKTIVITAS DIMUAT")}
 catch(e){isi.innerHTML=tabel("Riwayat aktivitas",baris("Riwayat belum tersedia",e.message,"Terbatas"));status("AKTIVITAS TERBATAS")}
}
async function tampilkanBerkas(){
 isi.innerHTML='<div class="memuat" role="status">Membaca sumber berkas…</div>';
 try{
  const jalur=pathBerkas.split("/").map(encodeURIComponent).join("/");
  const data=await ambil(api+"/contents/"+jalur+"?ref="+encodeURIComponent(cabangBerkas));
  let teks="Isi berkas tidak tersedia dalam format teks.";
  if(data.content&&data.encoding==="base64"){const b=Uint8Array.from(atob(data.content.replace(/\s/g,"")),c=>c.charCodeAt(0));teks=new TextDecoder().decode(b)}
  isi.innerHTML=metrik(["Nama berkas",pathBerkas.split("/").pop(),"Cabang "+cabangBerkas],["Ukuran",data.size||0,"Bita"],["Jenis",data.type||"berkas","Sumber repositori"])+'<section class="panel_data"><h2>Isi sumber · '+aman(pathBerkas)+'</h2><pre class="pratinjau_kode">'+aman(teks)+'</pre></section><div class="aksi"><a class="tombol" href="./index.html">Kembali ke direktori</a><button class="tombol" id="salin_isi" type="button">Salin isi berkas</button></div>';
  $("salin_isi").addEventListener("click",()=>navigator.clipboard.writeText(teks).then(()=>status("ISI BERKAS DISALIN")).catch(()=>status("GAGAL MENYALIN")));
  status("SUMBER DIMUAT");
 }catch(e){isi.innerHTML=tabel("Sumber berkas",baris("Berkas tidak dapat dibaca",e.message,"Terbatas"));status("SUMBER TERBATAS")}
}
function unduh(namaBerkas,isiBerkas){const url=URL.createObjectURL(new Blob([isiBerkas],{type:"application/json;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download=namaBerkas;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
document.querySelectorAll("[data_tab]").forEach(b=>{b.setAttribute("role","tab");b.setAttribute("aria-selected",String(b.classList.contains("aktif")));b.addEventListener("click",()=>tab(b.getAttribute("data_tab")))});
document.addEventListener("submit",e=>{
 if(e.target.id!=="form_aksi")return;
 e.preventDefault();
 const data=Object.fromEntries(new FormData(e.target).entries());
 const kunciSimpan="pb_rancangan_"+grup[0]+"_"+fitur;
 let daftarLokal=[];try{daftarLokal=JSON.parse(localStorage.getItem(kunciSimpan)||"[]")}catch{}
 daftarLokal.push({...data,waktu:new Date().toISOString()});
 try{localStorage.setItem(kunciSimpan,JSON.stringify(daftarLokal));$("hasil_aksi").textContent="Rancangan tersimpan pada perangkat ini. Jumlah rancangan: "+daftarLokal.length+". Belum dikirim ke repositori.";status("RANCANGAN TERSIMPAN")}
 catch{$("hasil_aksi").textContent="Penyimpanan peramban tidak tersedia. Salin data sebelum meninggalkan halaman.";status("PENYIMPANAN TIDAK TERSEDIA")}
});
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();const cari=$("cari_submenu");if(cari)cari.focus()}if(e.key==="Escape"){const cari=$("cari_submenu");if(cari&&document.activeElement===cari){cari.value="";cari.dispatchEvent(new Event("input"))}}});
ringkasan();
status("SISTEM INTERNAL");
})();