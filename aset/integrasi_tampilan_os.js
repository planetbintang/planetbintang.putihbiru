(()=>{'use strict';
const mulai=()=>{
 const nav=document.querySelector('.navigasi_pb');
 const utama=document.querySelector('main.utama');
 if(!nav||!utama||document.getElementById('ruang_kerja_os'))return;
 const gaya=document.createElement('style');gaya.id='gaya_ruang_kerja_os';
 gaya.textContent=`
 #ruang_kerja_os{display:flex;flex-direction:column;margin:14px clamp(8px,1.5vw,22px) 24px;width:calc(100% - clamp(16px,3vw,44px));min-height:calc(100vh - 112px);border:1px solid #d4e2f1;border-radius:10px;background:#fff;overflow:hidden;scroll-margin-top:12px}
 #ruang_kerja_os .kepala_ruang_os{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:11px 16px;border-bottom:1px solid #dce7f2;background:#fff;color:#173f68}
 #ruang_kerja_os .kepala_ruang_os strong{font-size:13px;letter-spacing:.04em}
 #ruang_kerja_os .kepala_ruang_os span{font-size:10px;color:#60758d}
 #bingkai_ruang_kerja_os{display:block;width:100%;height:calc(100vh - 170px);min-height:760px;flex:1;border:0;background:#f4f8fd}
 @media(max-width:760px){#ruang_kerja_os{margin:10px 6px 18px;width:calc(100% - 12px);min-height:calc(100vh - 90px)}#ruang_kerja_os .kepala_ruang_os{align-items:flex-start;flex-direction:column;gap:3px;padding:10px 12px}#bingkai_ruang_kerja_os{height:82vh;min-height:680px}}
 `;
 document.head.append(gaya);
 const area=document.createElement('section');area.id='ruang_kerja_os';area.setAttribute('aria-label','Ruang kerja sistem operasi PlanetBintang');
 const kepala=document.createElement('header');kepala.className='kepala_ruang_os';
 const judul=document.createElement('strong');judul.textContent='√OS · RUANG KERJA SISTEM OPERASI PLANETBINTANG';
 const keterangan=document.createElement('span');keterangan.textContent='Seluruh menu, aplikasi, pengaturan, penyimpanan, dan layanan sistem';
 kepala.append(judul,keterangan);
 const bingkai=document.createElement('iframe');bingkai.id='bingkai_ruang_kerja_os';bingkai.title='Sistem operasi √OS PlanetBintang';bingkai.src=new URL('./√OS/index.html',location.href).href;bingkai.loading='eager';bingkai.referrerPolicy='same-origin';bingkai.allow='fullscreen';
 area.append(kepala,bingkai);
 nav.insertAdjacentElement('afterend',area);
 const bukaOS=()=>{area.scrollIntoView({behavior:'smooth',block:'start'});try{bingkai.contentWindow.focus()}catch{}};
 document.querySelectorAll('[data-menu="os"],a.pb_tombol_os[href*="√OS"],.navigasi_pb a[href*="√OS"]').forEach(t=>{t.addEventListener('click',e=>{e.preventDefault();bukaOS()});});
 window.addEventListener('pb:os:diminta',bukaOS);
 window.addEventListener('message',e=>{if(e.origin!==location.origin||!e.data||e.data.sumber!=='pb_os')return;if(e.data.aksi==='kembali')window.scrollTo({top:0,behavior:'smooth'});});
 window.PBRuangKerjaOS=Object.freeze({elemen:area,bingkai,buka:bukaOS});
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mulai,{once:true});else mulai();
})();