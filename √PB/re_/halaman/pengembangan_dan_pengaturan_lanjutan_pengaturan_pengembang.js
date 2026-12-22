/* Pengendali khusus halaman Pengembangan Dan Pengaturan Lanjutan Pengaturan Pengembang; fungsi umum berada di mesin_halaman.js. */
(()=>{"use strict";
const pengaturan=Object.freeze({nama:"pengembangan_dan_pengaturan_lanjutan_pengaturan_pengembang",judul:"Pengembangan Dan Pengaturan Lanjutan Pengaturan Pengembang",kelompok:"repositori",fungsiUtama:"repositori",jalurUtama:""});
const mulai=()=>{if(window.PB_HALAMAN&&typeof window.PB_HALAMAN.aktifkan==="function"){window.PB_HALAMAN.aktifkan(pengaturan);return;}const mesin=document.createElement("script");mesin.src="mesin_halaman.js";mesin.onload=()=>window.PB_HALAMAN?.aktifkan(pengaturan);mesin.onerror=()=>{const pesan=document.createElement("output");pesan.textContent="Mesin halaman tidak dapat dimuat.";document.body.append(pesan)};document.head.append(mesin)};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mulai,{once:true});else mulai();
})();
