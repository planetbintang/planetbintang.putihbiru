/* Integrasi langsung ruang kerja √OS ke tampilan utama PlanetBintang */
(()=>{'use strict';
if(window.PBOSUtamaIntegrasi)return;
const sumber=document.currentScript;
const akar=new URL('../',sumber.src);
const alamatOS=new URL('√OS/index.html',akar).href;
const buat=(tag,atribut,teks)=>{const n=document.createElement(tag);Object.entries(atribut||{}).forEach(([k,v])=>n.setAttribute(k,v));if(teks!==undefined)n.textContent=teks;return n;};
const lapisan=buat('section',{id:'pb_os_utama_lapisan',hidden:'',role:'dialog','aria-modal':'true','aria-label':'Ruang kerja sistem operasi √OS','aria-hidden':'true'});
const kepala=buat('header',{id:'pb_os_utama_kepala'});
const merek=buat('div',{id:'pb_os_utama_merek'});
merek.append(buat('span',{id:'pb_os_utama_logo','aria-hidden':'true'},'√'));
const identitas=buat('div');
identitas.append(buat('strong',{},'PLANETBINTANG'),buat('small',{},'RUANG KERJA TERPADU · √OS'));
merek.append(identitas);
const aksi=buat('div',{id:'pb_os_utama_aksi'});
const kembali=buat('button',{type:'button'},'Kembali ke PlanetBintang');
const tutup=buat('button',{type:'button','aria-label':'Tutup ruang kerja √OS'},'Tutup');
aksi.append(kembali,tutup);kepala.append(merek,aksi);
const bingkai=buat('iframe',{id:'pb_os_utama_bingkai',title:'Sistem operasi √OS PlanetBintang',allow:'fullscreen'});
bingkai.dataset.alamat=alamatOS;lapisan.append(kepala,bingkai);document.body.append(lapisan);
function buka(){if(!bingkai.src||bingkai.src==='about:blank')bingkai.src=alamatOS;lapisan.hidden=false;lapisan.setAttribute('aria-hidden','false');document.body.classList.add('pb_os_utama_terbuka');tutup.focus();window.dispatchEvent(new CustomEvent('pb:os:dibuka',{detail:{alamat:alamatOS}}));}
function tutupLapisan(){lapisan.hidden=true;lapisan.setAttribute('aria-hidden','true');document.body.classList.remove('pb_os_utama_terbuka');window.dispatchEvent(new CustomEvent('pb:os:ditutup'));}
document.addEventListener('click',e=>{
const tombol=e.target.closest('#pb_beranda_integritas [data-menu="os"],a.pb_tombol_os[href*="√OS/index.html"]');
if(!tombol)return;e.preventDefault();e.stopPropagation();if(typeof e.stopImmediatePropagation==='function')e.stopImmediatePropagation();buka();
},true);
tutup.addEventListener('click',tutupLapisan);
kembali.addEventListener('click',tutupLapisan);
lapisan.addEventListener('click',e=>{if(e.target===lapisan)tutupLapisan();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!lapisan.hidden)tutupLapisan();});
window.PBOSUtamaIntegrasi=Object.freeze({buka,tutup:tutupLapisan,alamat:alamatOS,lapisan,bingkai});
})();