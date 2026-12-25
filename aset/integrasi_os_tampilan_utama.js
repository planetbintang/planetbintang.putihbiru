/* Penghubung √OS dengan tampilan utama PlanetBintang */
(()=>{'use strict';
if(window.PBOSUtamaIntegrasi)return;
const buka=()=>{
 const ruang=document.getElementById('ruang_kerja_os');
 if(!ruang){window.dispatchEvent(new CustomEvent('pb:os:diminta'));return false;}
 ruang.scrollIntoView({behavior:'smooth',block:'start'});
 const bingkai=ruang.querySelector('iframe');
 try{bingkai?.contentWindow?.focus();}catch{}
 window.dispatchEvent(new CustomEvent('pb:os:dibuka',{detail:{alamat:bingkai?.src||''}}));
 return true;
};
const tutup=()=>{window.scrollTo({top:0,behavior:'smooth'});window.dispatchEvent(new CustomEvent('pb:os:ditutup'));};
document.addEventListener('click',e=>{
 const tombol=e.target.closest('#pb_beranda_integritas [data-menu="os"],a.pb_tombol_os[href*="√OS"],.navigasi_pb a[href*="√OS"]');
 if(!tombol)return;
 const ruang=document.getElementById('ruang_kerja_os');
 if(!ruang)return;
 e.preventDefault();e.stopPropagation();buka();
},true);
window.PBOSUtamaIntegrasi=Object.freeze({buka,tutup,alamat:new URL('√OS/index.html',new URL('../',document.currentScript.src)).href});
})();