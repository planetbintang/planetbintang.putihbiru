(() => {
'use strict';
const $=(id)=>document.getElementById(id);
const akar='./';
const kunci={favorit:'pb_os_favorit',riwayat:'pb_os_riwayat',ringkas:'pb_os_ringkas',tema:'pb_os_tema'};
const baca=(nama,awal)=>{try{const v=localStorage.getItem(kunci[nama]);return v===null?awal:JSON.parse(v);}catch{return awal;}};
const simpan=(nama,nilai)=>{try{localStorage.setItem(kunci[nama],JSON.stringify(nilai));return true;}catch{return false;}};
let menu=[],favorit=baca('favorit',[]),riwayat=baca('riwayat',[]),bagian='beranda',menuAktif=null;
const aman=(nilai)=>String(nilai??'').replace(/[<>]/g,'');
const namaTampil=(nilai)=>nilai.replaceAll('_',' ').replace(/\b\p{L}/gu,h=>h.toLocaleUpperCase('id'));
const kelompok=(nilai)=>nilai.split('_')[0];
const urlMenu=(nilai)=>akar+encodeURIComponent(nilai)+'/.'+encodeURIComponent(nilai)+'.html';
const status=(teks)=>{if($('status_daftar'))$('status_daftar').textContent=teks;if($('status_sistem'))$('status_sistem').textContent=teks;};
const simpanRiwayat=(nama)=>{
 riwayat=[nama,...riwayat.filter(x=>x!==nama)].slice(0,60);
 simpan('riwayat',riwayat);
 if($('terakhir_dibuka'))$('terakhir_dibuka').textContent=namaTampil(nama);
};
const buatKartu=(nama)=>{
 const kartu=document.createElement('article');kartu.className='kartu_menu';
 const buka=document.createElement('button');buka.type='button';buka.className='buka_menu';buka.dataset.buka=nama;
 const ikon=document.createElement('span');ikon.className='ikon_menu';ikon.textContent='√';
 const isi=document.createElement('span');isi.className='isi_kartu_menu';
 const judul=document.createElement('strong');judul.className='nama_menu';judul.textContent=namaTampil(nama);
 const jenis=document.createElement('small');jenis.className='jenis_menu';jenis.textContent='Menu '+namaTampil(kelompok(nama));
 isi.append(judul,jenis);buka.append(ikon,isi);
 const bintang=document.createElement('button');bintang.type='button';bintang.className='aksi_favorit';bintang.dataset.favorit=nama;bintang.textContent=favorit.includes(nama)?'★':'☆';bintang.setAttribute('aria-label',favorit.includes(nama)?'Hapus dari favorit':'Tambahkan ke favorit');bintang.setAttribute('aria-pressed',String(favorit.includes(nama)));
 kartu.append(buka,bintang);return kartu;
};
const daftarTampil=()=>{
 const kisi=$('kisi_menu');if(!kisi)return;
 const kata=($('pencarian_menu')?.value||'').trim().toLocaleLowerCase('id');
 const saring=$('penyaring_menu')?.value||'semua';
 let hasil=[...menu];
 if(bagian==='favorit')hasil=hasil.filter(x=>favorit.includes(x));
 if(bagian==='riwayat')hasil=riwayat.map(x=>x).filter(x=>menu.includes(x));
 if(kata)hasil=hasil.filter(x=>namaTampil(x).toLocaleLowerCase('id').includes(kata));
 if(saring!=='semua'&&saring!=='favorit')hasil=hasil.filter(x=>kelompok(x)===saring);
 if(saring==='favorit')hasil=hasil.filter(x=>favorit.includes(x));
 kisi.replaceChildren();
 if(!hasil.length){const kosong=document.createElement('div');kosong.className='keadaan_kosong';kosong.textContent=bagian==='riwayat'?'Belum ada menu yang dibuka.':'Tidak ada menu yang sesuai dengan pencarian.';kisi.append(kosong);}
 else{const frag=document.createDocumentFragment();hasil.forEach(x=>frag.append(buatKartu(x)));kisi.append(frag);}
 if($('jumlah_menu'))$('jumlah_menu').textContent=menu.length.toLocaleString('id');
 if($('jumlah_favorit'))$('jumlah_favorit').textContent=favorit.length.toLocaleString('id');
 if($('status_daftar'))$('status_daftar').textContent=hasil.length.toLocaleString('id')+' menu ditampilkan';
};
const judulBagian=()=>{
 const judul={beranda:'Sistem Operasi √OS',aplikasi:'Semua aplikasi',favorit:'Menu favorit',riwayat:'Riwayat menu',pengaturan:'Pengaturan ruang kerja'};
 if($('judul_bagian'))$('judul_bagian').textContent=judul[bagian]||judul.beranda;
 if($('judul_daftar'))$('judul_daftar').textContent=bagian==='riwayat'?'Terakhir dibuka':bagian==='favorit'?'Menu favorit':'Menu utama';
 if($('panel_pengaturan'))$('panel_pengaturan').hidden=bagian!=='pengaturan';
};
const bukaMenu=(nama)=>{
 if(!menu.includes(nama))return;
 menuAktif=nama;simpanRiwayat(nama);
 if($('judul_jendela'))$('judul_jendela').textContent=namaTampil(nama);
 if($('bingkai_aplikasi'))$('bingkai_aplikasi').src=urlMenu(nama);
 if($('buka_tab'))$('buka_tab').dataset.url=urlMenu(nama);
 if($('jendela_aplikasi'))$('jendela_aplikasi').hidden=false;
 document.body.classList.add('jendela_terbuka');
};
const tutupJendela=()=>{
 if($('jendela_aplikasi'))$('jendela_aplikasi').hidden=true;
 if($('bingkai_aplikasi'))$('bingkai_aplikasi').src='about:blank';
 document.body.classList.remove('jendela_terbuka');
};
const muatMenu=async()=>{
 status('Menghubungkan indeks menu √OS…');
 try{
  const jawaban=await fetch(akar+'DAFTAR_MENU_UTAMA_1500.md',{cache:'no-store'});
  if(!jawaban.ok)throw new Error('Indeks menu tidak dapat dimuat ('+jawaban.status+').');
  const isi=await jawaban.text();
  const bagianUtama=isi.split('## Sembilan tingkat submenu')[0];
  menu=[...bagianUtama.matchAll(/^\d+\.\s+`([^`]+)`/gm)].map(x=>x[1]);
  if(!menu.length)throw new Error('Daftar menu utama kosong.');
  judulBagian();daftarTampil();status('Terhubung · '+menu.length.toLocaleString('id')+' menu utama');
 }catch(e){status(aman(e.message));const kisi=$('kisi_menu');if(kisi){kisi.replaceChildren();const pesan=document.createElement('div');pesan.className='keadaan_kosong';pesan.textContent=aman(e.message);kisi.append(pesan);}}
};
document.querySelectorAll('.menu_samping[data-bagian]').forEach(tombol=>tombol.addEventListener('click',()=>{
 bagian=tombol.dataset.bagian;
 document.querySelectorAll('.menu_samping[data-bagian]').forEach(x=>x.classList.toggle('aktif',x===tombol));
 judulBagian();daftarTampil();
}));
$('pencarian_menu')?.addEventListener('input',()=>{bagian='aplikasi';judulBagian();daftarTampil();});
$('penyaring_menu')?.addEventListener('change',daftarTampil);
$('kisi_menu')?.addEventListener('click',e=>{
 const bintang=e.target.closest('[data-favorit]');
 if(bintang){const nama=bintang.dataset.favorit;favorit=favorit.includes(nama)?favorit.filter(x=>x!==nama):[...favorit,nama];simpan('favorit',favorit);daftarTampil();return;}
 const buka=e.target.closest('[data-buka]');if(buka)bukaMenu(buka.dataset.buka);
});
$('tombol_muat')?.addEventListener('click',muatMenu);
$('tombol_tema')?.addEventListener('click',()=>{
 const gelap=!document.body.classList.contains('tema_gelap');
 document.body.classList.toggle('tema_gelap',gelap);simpan('tema',gelap?'gelap':'terang');
});
$('tombol_tampilan')?.addEventListener('click',async()=>{
 try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen();}catch{status('Mode layar penuh tidak didukung peramban ini.');}
});
$('tutup_jendela')?.addEventListener('click',tutupJendela);
$('jendela_aplikasi')?.addEventListener('click',e=>{if(e.target===$('jendela_aplikasi'))tutupJendela();});
$('buka_tab')?.addEventListener('click',()=>{const url=$('buka_tab').dataset.url;if(url)window.open(url,'_blank','noopener,noreferrer');});
$('hapus_riwayat')?.addEventListener('click',()=>{riwayat=[];simpan('riwayat',riwayat);if($('terakhir_dibuka'))$('terakhir_dibuka').textContent='Belum ada';daftarTampil();});
$('atur_ringkas')?.addEventListener('change',e=>{document.body.classList.toggle('ringkas',e.target.checked);simpan('ringkas',e.target.checked);});
const tema=baca('tema','terang');document.body.classList.toggle('tema_gelap',tema==='gelap');
const ringkas=baca('ringkas',false);document.body.classList.toggle('ringkas',ringkas);if($('atur_ringkas'))$('atur_ringkas').checked=ringkas;
if($('jumlah_favorit'))$('jumlah_favorit').textContent=favorit.length.toLocaleString('id');
if($('terakhir_dibuka')&&riwayat[0])$('terakhir_dibuka').textContent=namaTampil(riwayat[0]);
const perbaruiWaktu=()=>{
 const sekarang=new Date();
 if($('jam'))$('jam').textContent=new Intl.DateTimeFormat('id-ID',{hour:'2-digit',minute:'2-digit'}).format(sekarang);
 if($('tanggal'))$('tanggal').textContent=new Intl.DateTimeFormat('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(sekarang);
};
perbaruiWaktu();setInterval(perbaruiWaktu,30000);
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('pencarian_menu')?.focus();}
 if(e.key==='Escape'&&!$('jendela_aplikasi')?.hidden)tutupJendela();
});
window.addEventListener('online',()=>status('Koneksi tersedia'));
window.addEventListener('offline',()=>status('Koneksi terputus · menu tersimpan tetap dapat dicari'));
muatMenu();

/* Bilah navigasi bersama untuk setiap halaman menu yang dibuka di ruang kerja √OS. */
const bingkaiMenu=$("bingkai_aplikasi");
bingkaiMenu.addEventListener("load",()=>{
 try{
  const doc=bingkaiMenu.contentDocument;
  if(!doc||!doc.body||doc.getElementById("pb_os_bilah_navigasi"))return;
  doc.querySelectorAll('link[rel="stylesheet"]').forEach(link=>{
   if(!link.sheet){
    const nama=decodeURIComponent(location.pathname.split("/").pop()||"");
    const halaman=decodeURIComponent(new URL(bingkaiMenu.src).pathname.split("/").pop()||"");
    const pasangan=halaman.replace(/\\.html$/i,".css");
    if(pasangan!==halaman)link.href=new URL(pasangan,bingkaiMenu.src).href;
   }
  });
  const gaya=doc.createElement("style");
  gaya.id="pb_os_gaya_navigasi";
  gaya.textContent="#pb_os_bilah_navigasi{position:sticky;top:0;z-index:2147483000;display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:48px;padding:7px 14px;background:#fff;border-bottom:1px solid #d7e4f2;box-shadow:0 2px 8px #153f7010;font:13px Arial,sans-serif;color:#153f70}#pb_os_bilah_navigasi .pb_os_merek{display:flex;align-items:center;gap:9px;color:#1558a6;text-decoration:none;font-weight:800}#pb_os_bilah_navigasi .pb_os_logo{display:grid;place-items:center;width:30px;height:30px;border:1px solid #b9d2ed;border-radius:7px;background:#edf5ff;font-size:20px}#pb_os_bilah_navigasi .pb_os_aksi{display:flex;gap:7px}#pb_os_bilah_navigasi a.pb_os_tombol,#pb_os_bilah_navigasi button{display:inline-flex;align-items:center;justify-content:center;min-height:32px;padding:6px 11px;border:1px solid #cbdced;border-radius:7px;background:#f5f9ff;color:#1558a6;text-decoration:none;font:700 12px Arial,sans-serif;cursor:pointer}#pb_os_bilah_navigasi a.pb_os_tombol:hover,#pb_os_bilah_navigasi button:hover{background:#e8f2ff;border-color:#8fb6df}@media(max-width:520px){#pb_os_bilah_navigasi{padding:6px 8px;gap:6px}#pb_os_bilah_navigasi .pb_os_label{font-size:11px}#pb_os_bilah_navigasi a.pb_os_tombol,#pb_os_bilah_navigasi button{padding:6px 8px;font-size:11px}}";
  doc.head.append(gaya);
  const bilah=doc.createElement("div");
  bilah.id="pb_os_bilah_navigasi";
  const merek=doc.createElement("a");
  merek.className="pb_os_merek";
  const alamatMenuUtama=new URL(akar,location.href).href;
  merek.href=alamatMenuUtama;
  merek.innerHTML='<span class="pb_os_logo">√</span><span class="pb_os_label">PLANETBINTANG √OS</span>';
  const aksi=doc.createElement("div");aksi.className="pb_os_aksi";
  const beranda=doc.createElement("a");beranda.className="pb_os_tombol";beranda.href=alamatMenuUtama;beranda.textContent="Menu √OS";
  const kembali=doc.createElement("button");kembali.type="button";kembali.textContent="Kembali";kembali.addEventListener("click",()=>{try{if(doc.defaultView.history.length>1)doc.defaultView.history.back();else merek.click();}catch{merek.click();}});
  const tutup=doc.createElement("button");tutup.type="button";tutup.textContent="Tutup";tutup.addEventListener("click",()=>doc.defaultView.parent.document.getElementById("tutup_jendela")?.click());
  aksi.append(beranda,kembali,tutup);bilah.append(merek,aksi);doc.body.prepend(bilah);
 }catch(e){$("status_sistem").textContent="Menu dibuka; bilah navigasi tambahan tidak dapat dimuat pada halaman ini.";}
});
})();