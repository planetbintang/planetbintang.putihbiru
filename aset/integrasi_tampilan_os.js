(()=>{'use strict';
const mulai=()=>{
 const nav=document.querySelector('.navigasi_pb'),utama=document.querySelector('main.utama');
 if(!nav||!utama||document.getElementById('ruang_kerja_os'))return;
 const gaya=document.createElement('style');gaya.id='gaya_ruang_kerja_os';
 gaya.textContent=[
 '#ruang_kerja_os{margin:18px clamp(10px,2vw,28px) 26px;border:1px solid #d4e2f1;border-radius:12px;background:#fff;overflow:hidden;scroll-margin-top:16px}',
 '#ruang_kerja_os .kepala_ruang_os{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:13px 16px;border-bottom:1px solid #dce7f2;background:#f7faff;color:#173f68}',
 '#ruang_kerja_os .identitas_ruang_os{display:flex;flex-direction:column;gap:4px;min-width:220px}',
 '#ruang_kerja_os .identitas_ruang_os strong{font-size:14px;letter-spacing:.04em}',
 '#ruang_kerja_os .identitas_ruang_os span{font-size:11px;color:#60758d}',
 '#ruang_kerja_os .kendali_ruang_os{display:flex;gap:7px;flex-wrap:wrap}',
 '#ruang_kerja_os .kendali_ruang_os button{min-height:34px;padding:7px 11px;border:1px solid #bfd4eb;border-radius:7px;background:#fff;color:#1558a6;font:700 11px Arial,sans-serif;cursor:pointer}',
 '#ruang_kerja_os .kendali_ruang_os button:hover{background:#edf5ff;border-color:#8fb6df}',
 '#ruang_kerja_os .status_ruang_os{padding:7px 12px;border-bottom:1px solid #e5edf5;background:#fff;color:#60758d;font:11px Arial,sans-serif}',
 '#bingkai_ruang_kerja_os{display:block;width:100%;height:min(980px,88vh);min-height:780px;border:0;background:#f4f8fd}',
 '#ruang_kerja_os.layar_penuh{position:fixed;inset:8px;z-index:2147483000;margin:0;border-radius:9px;box-shadow:0 12px 48px #102b4d40}',
 '#ruang_kerja_os.layar_penuh #bingkai_ruang_kerja_os{height:calc(100vh - 112px);min-height:0}',
 '@media(max-width:600px){#ruang_kerja_os{margin:12px 8px 20px;border-radius:8px}#ruang_kerja_os .kepala_ruang_os{align-items:flex-start;flex-direction:column;gap:9px;padding:12px}#ruang_kerja_os .kendali_ruang_os{width:100%}#ruang_kerja_os .kendali_ruang_os button{flex:1}#bingkai_ruang_kerja_os{height:82vh;min-height:650px}#ruang_kerja_os.layar_penuh{inset:0;border-radius:0}#ruang_kerja_os.layar_penuh #bingkai_ruang_kerja_os{height:calc(100vh - 150px)}}'
 ].join('');
 document.head.append(gaya);
 const area=document.createElement('section');area.id='ruang_kerja_os';area.setAttribute('aria-label','Ruang kerja sistem operasi PlanetBintang');
 const kepala=document.createElement('header');kepala.className='kepala_ruang_os';
 const identitas=document.createElement('div');identitas.className='identitas_ruang_os';
 const judul=document.createElement('strong');judul.textContent='√OS · SISTEM OPERASI PLANETBINTANG';
 const keterangan=document.createElement('span');keterangan.textContent='1.500 menu utama · 13.500 submenu · aplikasi, penyimpanan, pengaturan, dan layanan sistem';
 identitas.append(judul,keterangan);
 const kendali=document.createElement('div');kendali.className='kendali_ruang_os';
 const penuh=document.createElement('button');penuh.type='button';penuh.textContent='Layar penuh';penuh.setAttribute('aria-label','Buka ruang kerja √OS dalam layar penuh');
 const muat=document.createElement('button');muat.type='button';muat.textContent='Muat ulang';
 const kembali=document.createElement('button');kembali.type='button';kembali.textContent='Tampilan utama PB';
 kendali.append(penuh,muat,kembali);kepala.append(identitas,kendali);
 const status=document.createElement('div');status.className='status_ruang_os';status.setAttribute('role','status');status.textContent='Menghubungkan seluruh komponen √OS…';
 const bingkai=document.createElement('iframe');bingkai.id='bingkai_ruang_kerja_os';bingkai.title='Sistem operasi √OS PlanetBintang';bingkai.src='./√OS/index.html?integrasi=planetbintang';bingkai.loading='eager';bingkai.referrerPolicy='same-origin';bingkai.setAttribute('allowfullscreen','');bingkai.setAttribute('allow','fullscreen; clipboard-write');
 bingkai.addEventListener('load',()=>{status.textContent='√OS terhubung · menu, aplikasi, ruang kerja, dan berkas sistem tersedia';});
 area.append(kepala,status,bingkai);nav.insertAdjacentElement('afterend',area);
 document.querySelectorAll('.navigasi_pb a[href="./√OS/"],a.pb_tombol_os[href="./√OS/index.html"]').forEach(a=>a.href='#ruang_kerja_os');
 const bukaOS=()=>{area.hidden=false;area.scrollIntoView({behavior:'smooth',block:'start'});try{bingkai.contentWindow.focus()}catch{}};
 penuh.addEventListener('click',()=>{if(area.classList.contains('layar_penuh')){area.classList.remove('layar_penuh');penuh.textContent='Layar penuh'}else{area.classList.add('layar_penuh');penuh.textContent='Keluar layar penuh'}});
 muat.addEventListener('click',()=>{status.textContent='Memuat ulang √OS…';bingkai.src='./√OS/index.html?integrasi=planetbintang&muat='+Date.now()});
 kembali.addEventListener('click',()=>{area.classList.remove('layar_penuh');penuh.textContent='Layar penuh';document.querySelector('#pb_beranda_integritas')?.scrollIntoView({behavior:'smooth',block:'start'})});
 document.querySelectorAll('[data-menu="os"]').forEach(t=>t.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();bukaOS()},true));
 document.querySelectorAll('a[href="#ruang_kerja_os"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();bukaOS()}));
 window.addEventListener('message',e=>{if(e.origin!==location.origin||!e.data||e.data.sumber!=='pb_os')return;if(e.data.aksi==='kembali'){area.classList.remove('layar_penuh');penuh.textContent='Layar penuh';document.querySelector('#pb_beranda_integritas')?.scrollIntoView({behavior:'smooth',block:'start'})}if(e.data.aksi==='status'&&typeof e.data.teks==='string')status.textContent=e.data.teks.slice(0,180)});
 window.PBOSIntegrasi=Object.freeze({buka:bukaOS,muat:()=>muat.click(),bingkai});
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mulai,{once:true});else mulai();
})();