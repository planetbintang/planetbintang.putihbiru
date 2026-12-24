/* PlanetBintang PutihBiru — Studio Kode lokal. */
(()=>{"use strict";
const ROOT=document.getElementById("studioKodePB");if(!ROOT||ROOT.dataset.ready)return;ROOT.dataset.ready="1";
const $=s=>ROOT.querySelector(s),KEY="pb_studio_kode_v1";
const templates={
"index.html":`<!doctype html>
<html lang="id">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Website Baru</title><link rel="stylesheet" href="style.css"></head>
<body><main><h1>Website PlanetBintang</h1><p>Mulai menulis dan mengembangkan website Anda.</p><button id="aksi">Uji fungsi</button></main><script src="script.js"><\/script></body></html>`,
"style.css":`body{font-family:Arial,sans-serif;margin:0;padding:40px;background:#f3f8ff;color:#18324d}main{max-width:760px;margin:auto;padding:32px;background:white;border:1px solid #d7e3ef}h1{color:#145da8}button{padding:10px 16px;background:#145da8;color:white;border:0;cursor:pointer}`,
"script.js":`document.getElementById("aksi")?.addEventListener("click",()=>alert("Website berjalan."));`
};
let files={},active="index.html",dirty=false;
function clone(v){return JSON.parse(JSON.stringify(v))}
function load(){try{const d=JSON.parse(localStorage.getItem(KEY)||"null");if(d&&d.files&&Object.keys(d.files).length){files=d.files;active=files[d.active]?d.active:Object.keys(files)[0];return}}catch(e){}files=clone(templates)}
function note(t){$("#skStatus").textContent=t}
function save(){try{localStorage.setItem(KEY,JSON.stringify({files,active,savedAt:new Date().toISOString()}));dirty=false;note("Tersimpan di penyimpanan browser perangkat ini · "+new Date().toLocaleTimeString("id-ID"));return true}catch(e){note("Gagal menyimpan: ruang penyimpanan browser mungkin penuh.");return false}}
function renderFiles(){const list=$("#skFiles");list.innerHTML="";Object.keys(files).sort().forEach(name=>{const b=document.createElement("button");b.className="sk-file";b.type="button";b.setAttribute("aria-current",String(name===active));const s=document.createElement("span");s.textContent=name;const sm=document.createElement("small");sm.textContent=name===active?"AKTIF":"";b.append(s,sm);b.addEventListener("click",()=>switchFile(name));list.append(b)})}
function switchFile(name){if(!Object.hasOwn(files,name))return;files[active]=$("#skCode").value;active=name;$("#skName").value=name;$("#skCode").value=files[name];renderFiles();note("Membuka "+name+(dirty?" · perubahan belum disimpan":""))}
function update(){files[active]=$("#skCode").value;dirty=true;note("Ada perubahan belum disimpan · "+active)}
function download(name,content){const blob=new Blob([content],{type:"text/plain;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function preview(){files[active]=$("#skCode").value;let html=files["index.html"]||"";const css=files["style.css"]||"",js=files["script.js"]||"";
if(!html.trim()){note("Tambahkan index.html untuk menjalankan pratinjau.");return}
const inlineCss="<style>"+css.replace(/<\/style/gi,"<\\/style")+"</style>";
const inlineJs="<script>"+js.replace(/<\/script/gi,"<\\/script")+"<\/script>";
const cssLink=/<link\b(?=[^>]*\brel=["']stylesheet["'])(?=[^>]*\bhref=["'](?:\.\/)?style\.css["'])[^>]*>/gi;
const jsTag=/<script\b(?=[^>]*\bsrc=["'](?:\.\/)?script\.js["'])[^>]*>\s*<\/script>/gi;
if(css){if(cssLink.test(html)){cssLink.lastIndex=0;html=html.replace(cssLink,inlineCss)}else if(!/<style\b/i.test(html))html=html.replace(/<\/head>/i,inlineCss+"</head>")}
if(js){if(jsTag.test(html)){jsTag.lastIndex=0;html=html.replace(jsTag,inlineJs)}else if(!/<script\b/i.test(html))html=html.replace(/<\/body>/i,inlineJs+"</body>")}
const frame=$("#skFrame");frame.srcdoc=html;note("Pratinjau diperbarui menggunakan berkas lokal. Kode berjalan di bingkai terisolasi.");}
function safeName(v){return /^[\p{L}\p{N}._-]+$/u.test(v)&&v!=="."&&v!==".."&&v.length<=100}
function exportProject(){files[active]=$("#skCode").value;const payload={format:"planetbintang-studio-v1",exportedAt:new Date().toISOString(),files};download("planetbintang-proyek.json",JSON.stringify(payload,null,2));note("Paket proyek JSON berhasil diunduh.")}
function importProject(file){const reader=new FileReader();reader.onload=()=>{try{let next;const text=String(reader.result||"");if(/\\.json$/i.test(file.name)){const d=JSON.parse(text);next=d.files||d}else{next={[file.name]:text}}if(!next||typeof next!=="object"||Array.isArray(next))throw Error("Format tidak sesuai");const valid={};for(const [n,c] of Object.entries(next)){if(!safeName(n)||typeof c!=="string")continue;valid[n]=c}if(!Object.keys(valid).length)throw Error("Tidak ada berkas teks yang valid");files={...files,...valid};active=Object.keys(valid)[0];$("#skName").value=active;$("#skCode").value=files[active];renderFiles();save();note("Impor berhasil: "+Object.keys(valid).length+" berkas.")}catch(e){note("Impor gagal: "+e.message)}};reader.readAsText(file)}
function init(){load();$("#skName").value=active;$("#skCode").value=files[active]||"";renderFiles();
$("#skCode").addEventListener("input",update);
$("#skName").addEventListener("change",()=>{const n=$("#skName").value.trim();if(!safeName(n)){note("Nama berkas tidak valid. Gunakan huruf, angka, titik, garis, atau garis bawah.");$("#skName").value=active;return}if(n!==active&&Object.hasOwn(files,n)){note("Nama berkas sudah digunakan.");$("#skName").value=active;return}files[active]=$("#skCode").value;delete files[active];files[n]=$("#skCode").value;active=n;dirty=true;renderFiles();note("Nama berkas diperbarui. Simpan perubahan.")});
$("#skNew").addEventListener("click",()=>{const n=prompt("Nama berkas baru, contoh: halaman.html");if(!n)return;if(!safeName(n)||Object.hasOwn(files,n)){note("Nama tidak valid atau sudah digunakan.");return}files[active]=$("#skCode").value;files[n]="";active=n;$("#skName").value=n;$("#skCode").value="";dirty=true;renderFiles();$("#skCode").focus();note("Berkas baru dibuat di ruang kerja lokal.")});
$("#skDelete").addEventListener("click",()=>{if(Object.keys(files).length<2){note("Minimal satu berkas harus tetap tersedia.");return}if(!confirm("Hapus "+active+" dari ruang kerja lokal?"))return;delete files[active];active=Object.keys(files)[0];$("#skName").value=active;$("#skCode").value=files[active];dirty=true;renderFiles();note("Berkas dihapus dari ruang kerja lokal. Simpan untuk mempertahankan perubahan.")});
$("#skSave").addEventListener("click",()=>{files[active]=$("#skCode").value;save()});
$("#skDownload").addEventListener("click",()=>download(active,$("#skCode").value));
$("#skExport").addEventListener("click",exportProject);
$("#skPreview").addEventListener("click",preview);
$("#skReset").addEventListener("click",()=>{if(!confirm("Kembalikan contoh awal? Draf lokal saat ini akan diganti."))return;files=clone(templates);active="index.html";$("#skName").value=active;$("#skCode").value=files[active];dirty=true;renderFiles();note("Contoh awal dimuat. Tekan Simpan untuk menyimpan.")});
$("#skImport").addEventListener("change",e=>{if(e.target.files[0])importProject(e.target.files[0]);e.target.value=""});
$("#skCode").addEventListener("keydown",e=>{if(e.key==="Tab"){e.preventDefault();const a=e.target,s=a.selectionStart,en=a.selectionEnd;a.setRangeText("  ",s,en,"end");update()}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="s"){e.preventDefault();files[active]=e.target.value;save()}});
window.addEventListener("beforeunload",e=>{if(dirty){e.preventDefault();e.returnValue=""}});
note("Ruang kerja siap. Draf disimpan lokal di browser perangkat ini.");
}
init();
})();