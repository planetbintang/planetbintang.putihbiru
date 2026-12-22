/* Pengendali khusus halaman Navigasi Utama Pasar Aplikasi Otomasi Eksternal; fungsi umum berada di mesin_halaman.js. */
(()=>{"use strict";
const pengaturan=Object.freeze({nama:"navigasi_utama_pasar_aplikasi_otomasi_eksternal",judul:"Navigasi Utama Pasar Aplikasi Otomasi Eksternal",kelompok:"otomasi",fungsiUtama:"otomasi",jalurUtama:"actions/runs?per_page=30"});
const mulai=()=>{if(window.PB_HALAMAN&&typeof window.PB_HALAMAN.aktifkan==="function"){window.PB_HALAMAN.aktifkan(pengaturan);return;}const mesin=document.createElement("script");mesin.src="mesin_halaman.js";mesin.onload=()=>window.PB_HALAMAN?.aktifkan(pengaturan);mesin.onerror=()=>{const pesan=document.createElement("output");pesan.textContent="Mesin halaman tidak dapat dimuat.";document.body.append(pesan)};document.head.append(mesin)};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mulai,{once:true});else mulai();
})();
