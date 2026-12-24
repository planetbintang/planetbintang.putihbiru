/* Pengendali khusus halaman Pengelolaan Organisasi Pengaturan; fungsi umum berada di mesin_halaman.js. */
(()=>{"use strict";
const pengaturan=Object.freeze({nama:"pengelolaan_organisasi_pengaturan",judul:"Pengelolaan Organisasi Pengaturan",kelompok:"organisasi",fungsiUtama:"organisasi",jalurUtama:"contributors?per_page=30"});
const mulai=()=>{if(window.PB_HALAMAN&&typeof window.PB_HALAMAN.aktifkan==="function"){window.PB_HALAMAN.aktifkan(pengaturan);return;}const mesin=document.createElement("script");mesin.src="mesin_halaman.js";mesin.onload=()=>window.PB_HALAMAN?.aktifkan(pengaturan);mesin.onerror=()=>{const pesan=document.createElement("output");pesan.textContent="Mesin halaman tidak dapat dimuat.";document.body.append(pesan)};document.head.append(mesin)};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mulai,{once:true});else mulai();
})();

/* PB PLATFORM GLOBAL */
(()=>{'use strict';window.PBPlatform=window.PBPlatform||{versi:'1.0',pesan(t){let n=document.querySelector('[data-pb-notifikasi]');if(!n){n=document.createElement('div');n.dataset.pbNotifikasi='';n.setAttribute('role','status');n.setAttribute('aria-live','polite');document.body.append(n)}n.textContent=t;setTimeout(()=>n.remove(),3000)},salin(t){return navigator.clipboard.writeText(String(t??''))}};document.addEventListener('click',e=>{const b=e.target.closest('[data-salin]');if(b){const x=b.dataset.salin?document.querySelector(b.dataset.salin):b;window.PBPlatform.salin(x?.value??x?.textContent).then(()=>window.PBPlatform.pesan('Teks disalin.'))}if(e.target.closest('[data-muat-ulang]'))location.reload()});document.addEventListener('submit',e=>{if(e.target.matches('form')&&!e.target.checkValidity()){e.preventDefault();e.target.reportValidity()}})})();
