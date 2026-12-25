(() => {
'use strict';
const $ = id => document.getElementById(id);
const akar = './';
const kunci = {favorit:'pb_os_favorit',riwayat:'pb_os_riwayat',ringkas:'pb_os_ringkas',tema:'pb_os_tema'};
const baca = (nome, inicial) => { try { const valor=localStorage.getItem(kunci[nome]); return valor===null?inicial:JSON.parse(valor); } catch { return inicial; } };
const simpan = (nome, valor) => { try { localStorage.setItem(kunci[nome],JSON.stringify(valor)); return true; } catch { return false; } };
let menu=[], favorit=baca('favorit',[]), riwayat=baca('riwayat',[]), bagian='beranda', batas=120;
if(!Array.isArray(favorit))favorit=[];
if(!Array.isArray(riwayat))riwayat=[];
const aman = nilai => String(nilai??'').replace(/[<>]/g,'');
const namaBerkas = jalur => String(jalur).split('/').pop().replace(/^\./,'').replace(/\.html$/i,'');
const namaTampil = jalur => namaBerkas(jalur).replaceAll('_',' ').replace(/\b\p{L}/gu,h=>h.toLocaleUpperCase('id'));
const kelompok = jalur => String(jalur).split('/')[1]?.split('_')[0]||'lainnya';
const urlMenu = jalur => akar+String(jalur).split('/').map(encodeURIComponent).join('/');
const status = teks => { if($('status_daftar'))$('status_daftar').textContent=teks; if($('status_sistem'))$('status_sistem').textContent=teks; };
const simpanRiwayat = jalur => {
 riwayat=[jalur,...riwayat.filter(x=>x!==jalur)].slice(0,100);
 simpan('riwayat',riwayat);
 if($('terakhir_dibuka'))$('terakhir_dibuka').textContent=namaTampil(jalur);
};
const buatKartu = jalur => {
 const kartu=document.createElement('article'); kartu.className='kartu_menu';
 const buka=document.createElement('button'); buka.type='button'; buka.className='buka_menu'; buka.dataset.buka=jalur;
 const ikon=document.createElement('span'); ikon.className='ikon_menu'; ikon.textContent='√';
 const isi=document.createElement('span'); isi.className='isi_kartu_menu';
 const judul=document.createElement('strong'); judul.className='nama_menu'; judul.textContent=namaTampil(jalur);
 const jenis=document.createElement('small'); jenis.className='jenis_menu';
 const induk=jalur.split('/').slice(0,-1).map(namaTampil).join(' / ');
 jenis.textContent=induk;
 isi.append(judul,jenis); buka.append(ikon,isi);
 const bintang=document.createElement('button'); bintang.type='button'; bintang.className='aksi_favorit';
 bintang.dataset.favorit=jalur; bintang.textContent=favorit.includes(jalur)?'★':'☆';
 bintang.setAttribute('aria-label',favorit.includes(jalur)?'Hapus dari favorit':'Tambahkan ke favorit');
 bintang.setAttribute('aria-pressed',String(favorit.includes(jalur)));
 kartu.append(buka,bintang); return kartu;
};
const buatKartuKelompok = (namaAkar, halaman) => {
 const kartu=document.createElement('article'); kartu.className='kartu_menu kartu_kelompok';
 const gayaId='gaya_hierarki_direktori_os';
 if(!document.getElementById(gayaId)){
  const gaya=document.createElement('style');gaya.id=gayaId;
  gaya.textContent='.pohon_menu{display:grid;gap:7px;margin-top:12px}.simpul_menu{min-width:0;border:1px solid #d7e4f2;border-radius:9px;background:#fff}.simpul_menu>summary{display:flex;align-items:center;gap:9px;padding:10px 12px;color:#174d86;font-weight:700;cursor:pointer;list-style:none}.simpul_menu>summary::-webkit-details-marker{display:none}.simpul_menu>summary:before{content:"▸";color:#4b78a8}.simpul_menu[open]>summary:before{content:"▾"}.simpul_menu .isi_simpul{display:grid;gap:7px;padding:0 10px 10px 22px}.baris_berkas_menu{display:flex;align-items:center;gap:8px;min-width:0}.buka_berkas_menu{flex:1;min-width:0;text-align:left;padding:9px 11px;border:1px solid #e1eaf4;border-radius:7px;background:#f7faff;color:#174d86;font:600 13px Arial,sans-serif;cursor:pointer;overflow-wrap:anywhere}.buka_berkas_menu:hover{background:#eaf3ff;border-color:#aac9e9}.favorit_berkas_menu{width:34px;min-width:34px;height:34px;border:1px solid #d7e4f2;border-radius:7px;background:#fff;color:#1558a6;cursor:pointer}.jalur_simpul_menu{display:block;padding:0 12px 8px;color:#6b819b;font-size:11px;overflow-wrap:anywhere}';
  document.head.append(gaya);
 }
 const kepala=document.createElement('div'); kepala.className='kepala_kelompok';
 const judul=document.createElement('strong'); judul.className='nama_menu'; judul.textContent=namaTampil(namaAkar);
 const jumlah=document.createElement('small'); jumlah.className='jumlah_tingkat'; jumlah.textContent=halaman.length.toLocaleString('id')+' halaman · folder dan berkas terkait';
 kepala.append(judul,jumlah); kartu.append(kepala);
 const jalurUtama='√OS/'+namaAkar+'/.'+namaAkar+'.html';
 const aksiUtama=document.createElement('div');aksiUtama.className='baris_berkas_menu';
 const bukaUtama=document.createElement('button');bukaUtama.type='button';bukaUtama.className='buka_berkas_menu';bukaUtama.dataset.buka=jalurUtama;bukaUtama.textContent='Buka menu utama · '+namaTampil(namaAkar);
 const favoritUtama=document.createElement('button');favoritUtama.type='button';favoritUtama.className='favorit_berkas_menu';favoritUtama.dataset.favorit=jalurUtama;favoritUtama.textContent=favorit.includes(jalurUtama)?'★':'☆';favoritUtama.setAttribute('aria-label',favorit.includes(jalurUtama)?'Hapus dari favorit':'Tambahkan ke favorit');favoritUtama.setAttribute('aria-pressed',String(favorit.includes(jalurUtama)));
 aksiUtama.append(bukaUtama,favoritUtama);kartu.append(aksiUtama);
 const akarPohon={nama:namaAkar,jalur:'√OS/'+namaAkar,anak:new Map(),halaman:null};
 halaman.forEach(jalur=>{
  const bagianJalur=jalur.split('/').slice(2);
  const namaFile=bagianJalur.pop()||'';
  const namaFolder=namaFile.replace(/^\./,'').replace(/\.html$/i,'');
  let simpul=akarPohon;
  bagianJalur.forEach((nama,index)=>{
   if(!simpul.anak.has(nama))simpul.anak.set(nama,{nama,jalur:'√OS/'+namaAkar+'/'+bagianJalur.slice(0,index+1).join('/'),anak:new Map(),halaman:null});
   simpul=simpul.anak.get(nama);
  });
  simpul.halaman=jalur;
 });
 const buatSimpul=(simpul,akar=false)=>{
  const wadah=document.createElement(akar?'div':'details');
  wadah.className=akar?'pohon_menu':'simpul_menu';
  if(akar){
   const ringkas=document.createElement('div');ringkas.className='jalur_simpul_menu';ringkas.textContent='Folder utama: '+simpul.jalur;wadah.append(ringkas);
  }else{
   const ringkas=document.createElement('summary');ringkas.textContent=namaTampil(simpul.nama);wadah.append(ringkas);
  }
  const isi=document.createElement('div');isi.className='isi_simpul';
  if(simpul.halaman){
   const baris=document.createElement('div');baris.className='baris_berkas_menu';
   const buka=document.createElement('button');buka.type='button';buka.className='buka_berkas_menu';buka.dataset.buka=simpul.halaman;buka.textContent='Buka menu · '+namaTampil(simpul.nama)+' (.'+simpul.nama+'.html)';
   const bintang=document.createElement('button');bintang.type='button';bintang.className='favorit_berkas_menu';bintang.dataset.favorit=simpul.halaman;bintang.textContent=favorit.includes(simpul.halaman)?'★':'☆';bintang.setAttribute('aria-label',favorit.includes(simpul.halaman)?'Hapus dari favorit':'Tambahkan ke favorit');bintang.setAttribute('aria-pressed',String(favorit.includes(simpul.halaman)));
   baris.append(buka,bintang);isi.append(baris);
  }
  for(const anak of simpul.anak.values())isi.append(buatSimpul(anak));
  if(akar)wadah.append(isi);else wadah.append(isi);
  return wadah;
 };
 kartu.append(buatSimpul(akarPohon,true));
 return kartu;
};
const daftarTampil = () => {
 const kisi=$('kisi_menu'); if(!kisi)return;
 const kata=($('pencarian_menu')?.value||'').trim().toLocaleLowerCase('id');
 const saring=$('penyaring_menu')?.value||'semua';
 let hasil=[...menu];
 if(bagian==='favorit')hasil=hasil.filter(x=>favorit.includes(x));
 if(bagian==='riwayat')hasil=riwayat.filter(x=>menu.includes(x));
 if(kata)hasil=hasil.filter(x=>(namaTampil(x)+' '+x).toLocaleLowerCase('id').includes(kata));
 if(saring!=='semua'&&saring!=='favorit')hasil=hasil.filter(x=>kelompok(x)===saring);
 if(saring==='favorit')hasil=hasil.filter(x=>favorit.includes(x));
 const kelompokMenu=new Map();
 hasil.forEach(jalur=>{const namaAkar=jalur.split('/')[1]||'lainnya';if(!kelompokMenu.has(namaAkar))kelompokMenu.set(namaAkar,[]);kelompokMenu.get(namaAkar).push(jalur);});
 const semuaKelompok=[...kelompokMenu.entries()];
 const tampil=semuaKelompok.slice(0,batas);
 kisi.replaceChildren();
 if(!tampil.length){
  const kosong=document.createElement('div'); kosong.className='keadaan_kosong';
  kosong.textContent=bagian==='riwayat'?'Belum ada halaman yang dibuka.':'Tidak ada menu yang sesuai dengan pencarian.';
  kisi.append(kosong);
 }else{
  const frag=document.createDocumentFragment();
  tampil.forEach(([namaAkar,halaman])=>frag.append(buatKartuKelompok(namaAkar,halaman)));
  kisi.append(frag);
 }
 if($('jumlah_menu'))$('jumlah_menu').textContent=new Set(menu.map(jalur=>jalur.split('/')[1])).size.toLocaleString('id')+' menu utama';
 if($('jumlah_favorit'))$('jumlah_favorit').textContent=favorit.length.toLocaleString('id');
 if($('status_daftar'))$('status_daftar').textContent='Menampilkan '+tampil.length.toLocaleString('id')+' kelompok dari '+semuaKelompok.length.toLocaleString('id')+' menu utama · '+hasil.length.toLocaleString('id')+' halaman cocok';
 if($('tombol_lanjut'))$('tombol_lanjut').hidden=tampil.length>=semuaKelompok.length;
};
const judulBagian = () => {
 const judul={beranda:'Sistem Operasi √OS',aplikasi:'Semua menu dan aplikasi',favorit:'Menu favorit',riwayat:'Riwayat halaman',pengaturan:'Pengaturan ruang kerja'};
 if($('judul_bagian'))$('judul_bagian').textContent=judul[bagian]||judul.beranda;
 if($('judul_daftar'))$('judul_daftar').textContent=bagian==='riwayat'?'Terakhir dibuka':bagian==='favorit'?'Menu favorit':'Direktori menu √OS';
 if($('panel_pengaturan'))$('panel_pengaturan').hidden=bagian!=='pengaturan';
 if($('bagian_menu'))$('bagian_menu').hidden=bagian==='pengaturan';
};
const bukaMenu = jalur => {
 if(!menu.includes(jalur))return;
 simpanRiwayat(jalur);
 const alamat=urlMenu(jalur);
 if($('judul_jendela'))$('judul_jendela').textContent=namaTampil(jalur);
 if($('bingkai_aplikasi'))$('bingkai_aplikasi').src=alamat;
 if($('buka_tab'))$('buka_tab').dataset.url=alamat;
 if($('jendela_aplikasi'))$('jendela_aplikasi').hidden=false;
 document.body.classList.add('jendela_terbuka');
};
const tutupJendela = () => {
 if($('jendela_aplikasi'))$('jendela_aplikasi').hidden=true;
 if($('bingkai_aplikasi'))$('bingkai_aplikasi').src='about:blank';
 document.body.classList.remove('jendela_terbuka');
};
const muatMenu = async () => {
 status('Menghubungkan 1.500 menu utama dan seluruh tingkat submenu √OS…');
 try {
  const jawaban=await fetch(akar+'DAFTAR_MENU_UTAMA_1500.md',{cache:'no-store'});
  if(!jawaban.ok)throw new Error('Indeks 1.500 menu utama tidak dapat dimuat ('+jawaban.status+').');
  const isi=await jawaban.text();
  const utama=isi.split('\n').flatMap(baris=>{
   const cocok=baris.match(/^\s*\d+\.\s+`([a-z0-9_]+)`\s*$/);
   return cocok?[cocok[1]]:[];
  });
  const bagianSubmenu=isi.split('## Sembilan tingkat submenu')[1]||'';
  const submenu=bagianSubmenu.split('\n').flatMap(baris=>{
   const cocok=baris.match(/^\s*\d+\.\s+`([a-z0-9_]+)`\s*$/);
   return cocok?[cocok[1]]:[];
  });
  const unik=[...new Set(utama)];
  if(unik.length!==1500)throw new Error('Indeks harus memuat tepat 1.500 nama menu utama yang unik.');
  if(submenu.length!==9||new Set(submenu).size!==9)throw new Error('Indeks harus memuat tepat sembilan nama tingkat submenu yang unik.');
  menu=unik.flatMap(nama=>{
   const halaman=['√OS/'+nama+'/.'+nama+'.html'];
   let jalur='√OS/'+nama;
   submenu.forEach(turunan=>{
    jalur+='/'+turunan;
    halaman.push(jalur+'/.'+turunan+'.html');
   });
   return halaman;
  });
  batas=120; judulBagian(); daftarTampil();
  status('√OS terhubung · 1.500 menu utama · 13.500 submenu bertingkat · 15.000 halaman menu');
 }catch(e){
  status(aman(e.message));
  const kisi=$('kisi_menu');
  if(kisi){kisi.replaceChildren();const pesan=document.createElement('div');pesan.className='keadaan_kosong';pesan.textContent=aman(e.message);kisi.append(pesan);}
 }
};
document.querySelectorAll('.menu_samping[data-bagian]').forEach(t=>{
 t.addEventListener('click',()=>{
  bagian=t.dataset.bagian; batas=120;
  document.querySelectorAll('.menu_samping[data-bagian]').forEach(x=>x.classList.toggle('aktif',x===t));
  judulBagian(); daftarTampil();
 });
});
$('pencarian_menu')?.addEventListener('input',()=>{bagian='aplikasi';batas=120;judulBagian();daftarTampil();});
$('penyaring_menu')?.addEventListener('change',()=>{batas=120;daftarTampil();});
$('kisi_menu')?.addEventListener('click',e=>{
 const bintang=e.target.closest('[data-favorit]');
 if(bintang){const jalur=bintang.dataset.favorit;favorit=favorit.includes(jalur)?favorit.filter(x=>x!==jalur):[...favorit,jalur];simpan('favorit',favorit);daftarTampil();return;}
 const buka=e.target.closest('[data-buka]');if(buka)bukaMenu(buka.dataset.buka);
});
$('tombol_lanjut')?.addEventListener('click',()=>{batas+=120;daftarTampil();});
$('tombol_muat')?.addEventListener('click',muatMenu);
$('tombol_tema')?.addEventListener('click',()=>{const gelap=!document.body.classList.contains('tema_gelap');document.body.classList.toggle('tema_gelap',gelap);simpan('tema',gelap?'gelap':'terang');});
$('tombol_tampilan')?.addEventListener('click',async()=>{try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen();}catch{status('Mode layar penuh tidak didukung peramban ini.');}});
$('tutup_jendela')?.addEventListener('click',tutupJendela);
$('jendela_aplikasi')?.addEventListener('click',e=>{if(e.target===$('jendela_aplikasi'))tutupJendela();});
$('buka_tab')?.addEventListener('click',()=>{const alamat=$('buka_tab').dataset.url;if(alamat)window.open(alamat,'_blank','noopener,noreferrer');});
$('hapus_riwayat')?.addEventListener('click',()=>{riwayat=[];simpan('riwayat',riwayat);if($('terakhir_dibuka'))$('terakhir_dibuka').textContent='Belum ada';daftarTampil();});
$('atur_ringkas')?.addEventListener('change',e=>{document.body.classList.toggle('ringkas',e.target.checked);simpan('ringkas',e.target.checked);});
const tema=baca('tema','terang');document.body.classList.toggle('tema_gelap',tema==='gelap');
const ringkas=baca('ringkas',false);document.body.classList.toggle('ringkas',ringkas);if($('atur_ringkas'))$('atur_ringkas').checked=ringkas;
if($('jumlah_favorit'))$('jumlah_favorit').textContent=favorit.length.toLocaleString('id');
if($('terakhir_dibuka')&&riwayat[0])$('terakhir_dibuka').textContent=namaTampil(riwayat[0]);
const perbaruiWaktu=()=>{const sekarang=new Date();if($('jam'))$('jam').textContent=new Intl.DateTimeFormat('id-ID',{hour:'2-digit',minute:'2-digit'}).format(sekarang);if($('tanggal'))$('tanggal').textContent=new Intl.DateTimeFormat('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(sekarang);};
perbaruiWaktu();setInterval(perbaruiWaktu,30000);
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('pencarian_menu')?.focus();}if(e.key==='Escape'&&!$('jendela_aplikasi')?.hidden)tutupJendela();});
window.addEventListener('online',()=>status('Koneksi tersedia'));window.addEventListener('offline',()=>status('Koneksi terputus · halaman yang sudah dimuat tetap tersimpan'));
const bingkaiMenu=$('bingkai_aplikasi');
bingkaiMenu?.addEventListener('load',()=>{
 try{
  const doc=bingkaiMenu.contentDocument;
  if(!doc||!doc.body||!doc.head)return;
  const halaman=new URL(bingkaiMenu.src);
  const namaHalaman=decodeURIComponent(halaman.pathname.split('/').pop()||'');
  const namaGaya=namaHalaman.replace(/\.html$/i,'.css');
  doc.querySelectorAll('link[rel~="stylesheet"]').forEach(link=>{link.href=new URL(encodeURIComponent(namaGaya),halaman).href;});
  if(doc.getElementById('pb_os_bilah_navigasi'))return;
  const gaya=doc.createElement('style');gaya.id='pb_os_gaya_navigasi';
  gaya.textContent='#pb_os_bilah_navigasi{position:sticky;top:0;z-index:2147483000;display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:48px;padding:7px 14px;background:#fff;border-bottom:1px solid #d7e4f2;box-shadow:0 2px 8px #153f7010;font:13px Arial,sans-serif;color:#153f70}#pb_os_bilah_navigasi .pb_os_merek{display:flex;align-items:center;gap:9px;color:#1558a6;text-decoration:none;font-weight:800}#pb_os_bilah_navigasi .pb_os_logo{display:grid;place-items:center;width:30px;height:30px;border:1px solid #b9d2ed;border-radius:7px;background:#edf5ff;font-size:20px}#pb_os_bilah_navigasi .pb_os_aksi{display:flex;gap:7px}#pb_os_bilah_navigasi a.pb_os_tombol,#pb_os_bilah_navigasi button{display:inline-flex;align-items:center;justify-content:center;min-height:32px;padding:6px 11px;border:1px solid #cbdced;border-radius:7px;background:#f5f9ff;color:#1558a6;text-decoration:none;font:700 12px Arial,sans-serif;cursor:pointer}#pb_os_bilah_navigasi a.pb_os_tombol:hover,#pb_os_bilah_navigasi button:hover{background:#e8f2ff;border-color:#8fb6df}@media(max-width:520px){#pb_os_bilah_navigasi{padding:6px 8px;gap:6px}#pb_os_bilah_navigasi .pb_os_label{font-size:11px}#pb_os_bilah_navigasi a.pb_os_tombol,#pb_os_bilah_navigasi button{padding:6px 8px;font-size:11px}}';
  doc.head.append(gaya);
  const bilah=doc.createElement('div');bilah.id='pb_os_bilah_navigasi';
  const merek=doc.createElement('a');merek.className='pb_os_merek';merek.href=new URL('./',location.href).href;
  merek.innerHTML='<span class="pb_os_logo">√</span><span class="pb_os_label">PLANETBINTANG √OS</span>';
  const aksi=doc.createElement('div');aksi.className='pb_os_aksi';
  const beranda=doc.createElement('a');beranda.className='pb_os_tombol';beranda.href=new URL('./',location.href).href;beranda.textContent='Menu √OS';
  const kembali=doc.createElement('button');kembali.type='button';kembali.textContent='Kembali';kembali.addEventListener('click',()=>{try{if(doc.defaultView.history.length>1)doc.defaultView.history.back();else doc.defaultView.location.href=new URL('./',location.href).href;}catch{doc.defaultView.location.href=new URL('./',location.href).href;}});
  const tutup=doc.createElement('button');tutup.type='button';tutup.textContent='Tutup';tutup.addEventListener('click',()=>document.getElementById('tutup_jendela')?.click());
  aksi.append(beranda,kembali,tutup);bilah.append(merek,aksi);doc.body.prepend(bilah);window.PBOSBangunRuangKerja?.(doc,halaman.pathname);
 }catch{status('Halaman dimuat; beberapa kendali tambahan dibatasi oleh peramban.');}
});
muatMenu();
})();