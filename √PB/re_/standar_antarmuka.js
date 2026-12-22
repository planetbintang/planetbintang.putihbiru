/* Inti standar antarmuka PlanetBintang PutihBiru */
(()=>{"use strict";
const PB=window.PB_STANDAR||{};
PB.versi="2026.12";
PB.teksAman=nilai=>String(nilai??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
PB.bacaData=(kunci,nilaiAwal=null)=>{try{const isi=localStorage.getItem(kunci);return isi===null?nilaiAwal:JSON.parse(isi)}catch{return nilaiAwal}};
PB.simpanData=(kunci,nilai)=>{try{localStorage.setItem(kunci,JSON.stringify(nilai));return true}catch{return false}};
PB.kirimPerubahan=(nama,detail={})=>window.dispatchEvent(new CustomEvent("pb:"+nama,{detail}));
window.PB_STANDAR=PB;
window.addEventListener("error",e=>window.dispatchEvent(new CustomEvent("pb:kesalahan",{detail:{pesan:e.message||"Kesalahan antarmuka",berkas:e.filename||"",baris:e.lineno||0}})));
})();