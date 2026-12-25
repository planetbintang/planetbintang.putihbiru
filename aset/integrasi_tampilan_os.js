(()=>{'use strict';
const mulai=()=>{
 const nav=document.querySelector('.navigasi_pb');
 const utama=document.querySelector('main.utama');
 if(!nav||!utama||document.getElementById('ruang_kerja_os'))return;
 const gaya=document.createElement('style');
 gaya.id='gaya_ruang_kerja_os';
 gaya.textContent=`
 #ruang_kerja_os{margin:18px clamp(10px,2vw,28px) 26px;border:1px solid #d4e2f1;border-radius:12px;background:#fff;overflow:hidden;scroll-margin-top:16px}
 #ruang_kerja_os .kepala_ruang_os{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:14px 18px;border-bottom:1px solid #dce7f2;background:#f7faff;color:#173f68}
 #ruang_kerja_os .kepala_ruang_os strong{font-size:14px;letter-spacing:.04em}
 #ruang_kerja_os .kepala_ruang_os span{font-size:11px;color:#60758d}
 #bingkai_ruang_kerja_os{display:block;width:100%;height:min(920px,calc(100vh - 100px));min-height:760px;border:0;background:#f4f8fd}
 @media(max-width:600px){#ruang_kerja_os{margin:12px 8px 20px;border-radius:8px}#ruang_kerja_os .kepala_ruang_os{align-items:flex-start;flex-direction:column;gap:4px;padding:12px}#bingkai_ruang_kerja_os{height:82vh;min-height:680px}}
 `;
 document.head.append(gaya);
 const area=document.createElement('section');
 area.id='ruang_kerja_os';
 area.setAttribute('aria-label','Ruang kerja sistem operasi PlanetBintang');
 const kepala=document.createElement('header');
 kepala.className='kepala_ruang_os';
 const judul=document.createElement('strong');
 judul.textContent='√OS · RUANG KERJA SISTEM OPERASI PLANETBINTANG';
 const keterangan=document.createElement('span');
 keterangan.textContent='Antarmuka, direktori 1.500 menu, aplikasi, penyimpanan, dan pengaturan sistem';
 kepala.append(judul,keterangan);
 const bingkai=document.createElement('iframe');
 bingkai.id='bingkai_ruang_kerja_os';
 bingkai.title='Sistem operasi √OS PlanetBintang';
 bingkai.src='./√OS/index.html';
 bingkai.loading='eager';
 bingkai.referrerPolicy='same-origin';
 area.append(kepala,bingkai);
 nav.insertAdjacentElement('afterend',area);
 document.querySelectorAll('.navigasi_pb a[href="./√OS/"],a.pb_tombol_os[href="./√OS/index.html"]').forEach(a=>a.href='#ruang_kerja_os');
 const bukaOS=()=>{
  area.scrollIntoView({behavior:'smooth',block:'start'});
  try{bingkai.contentWindow.focus()}catch{}
 };
 document.querySelectorAll('[data-menu="os"]').forEach(t=>{
  t.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();bukaOS()},true);
 });
 document.querySelectorAll('a[href="#ruang_kerja_os"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();bukaOS()}));
 window.addEventListener('message',e=>{
  if(e.origin!==location.origin||!e.data||e.data.sumber!=='pb_os')return;
  if(e.data.aksi==='kembali')window.scrollTo({top:0,behavior:'smooth'});
 });
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mulai,{once:true});else mulai();
})();