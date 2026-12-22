/* Pengendali khusus halaman Navigasi Utama Proyek Proyek Organisasi; fungsi umum berada di mesin_halaman.js. */
(()=>{"use strict";
const pengaturan=Object.freeze({nama:"navigasi_utama_proyek_proyek_organisasi",judul:"Navigasi Utama Proyek Proyek Organisasi",kelompok:"proyek",fungsiUtama:"proyek",jalurUtama:"projects?per_page=30"});
const mulai=()=>{if(window.PB_HALAMAN&&typeof window.PB_HALAMAN.aktifkan==="function"){window.PB_HALAMAN.aktifkan(pengaturan);return;}const mesin=document.createElement("script");mesin.src="mesin_halaman.js";mesin.onload=()=>window.PB_HALAMAN?.aktifkan(pengaturan);mesin.onerror=()=>{const pesan=document.createElement("output");pesan.textContent="Mesin halaman tidak dapat dimuat.";document.body.append(pesan)};document.head.append(mesin)};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mulai,{once:true});else mulai();
})();
