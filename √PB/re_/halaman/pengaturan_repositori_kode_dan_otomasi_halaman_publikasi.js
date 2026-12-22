/* Pengendali khusus halaman Pengaturan Repositori Kode Dan Otomasi Halaman Publikasi; fungsi umum berada di mesin_halaman.js. */
(()=>{"use strict";
const pengaturan=Object.freeze({nama:"pengaturan_repositori_kode_dan_otomasi_halaman_publikasi",judul:"Pengaturan Repositori Kode Dan Otomasi Halaman Publikasi",kelompok:"otomasi",fungsiUtama:"otomasi",jalurUtama:"actions/runs?per_page=30"});
const mulai=()=>{if(window.PB_HALAMAN&&typeof window.PB_HALAMAN.aktifkan==="function"){window.PB_HALAMAN.aktifkan(pengaturan);return;}const mesin=document.createElement("script");mesin.src="mesin_halaman.js";mesin.onload=()=>window.PB_HALAMAN?.aktifkan(pengaturan);mesin.onerror=()=>{const pesan=document.createElement("output");pesan.textContent="Mesin halaman tidak dapat dimuat.";document.body.append(pesan)};document.head.append(mesin)};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mulai,{once:true});else mulai();
})();
