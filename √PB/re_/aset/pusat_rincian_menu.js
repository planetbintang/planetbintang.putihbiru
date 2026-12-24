(()=>{"use strict";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const slug=s=>String(s||"menu").toLocaleLowerCase("id").replace(/[^a-z0-9]+/g," ").trim();
const titleOf=p=>$("h2,h3,h4",p)?.textContent.trim()||p.id.replace(/^panel_/,"").replace(/_/g," ");
const description=p=>$("p",p)?.textContent.trim()||"Panel ini mengelola bagian "+titleOf(p)+".";
const inputNames=p=>$$("input:not([type=hidden]),select,textarea",p).map(x=>x.closest("label")?.childNodes[0]?.textContent.trim()||x.getAttribute("aria-label")||x.name||x.id||"Masukan");
const functionPanels=[...new Set([...$("section.pb_panel[id^=panel_],section[data-fungsi],article[data-fungsi]"),...$("[data-fungsi],[data-rincian],[data-aksi]").map(el=>el.closest("section.pb_panel,article")||el.parentElement)].filter(Boolean))];
function enrich(p,i){
 if(p.dataset.pbDetailReady)return;p.dataset.pbDetailReady="1";
 const name=titleOf(p),desc=description(p),fields=inputNames(p),slugName=slug(name);
 const box=document.createElement("details");box.className="pb-menu-detail";
 box.innerHTML='<summary>Rincian lengkap menu <span class="pb-detail-arrow">＋</span></summary>'+
 '<div class="pb-detail-body"><div class="pb-detail-grid">'+
 '<div><small>IDENTITAS MENU</small><strong>'+esc(name)+'</strong><p>'+esc(desc)+'</p></div>'+
 '<div><small>TUJUAN PENGGUNAAN</small><p>Gunakan bagian ini untuk mengelola '+esc(slugName)+'. Periksa data yang dipilih sebelum menjalankan tindakan dan tinjau hasilnya pada area status menu.</p></div>'+
 '<div><small>DATA / MASUKAN</small><p>'+(fields.length?fields.map(esc).join(" · "):"Menu ini tidak meminta masukan langsung.")+'</p></div>'+
 '<div><small>ALUR KERJA</small><ol><li>Pilih atau masukkan data yang diperlukan.</li><li>Periksa nilai dan status proses.</li><li>Jalankan tombol tindakan pada menu.</li><li>Baca hasil atau pesan kesalahan sebelum melanjutkan.</li></ol></div>'+
 '</div><div class="pb-detail-note"><b>Batas akses:</b> perubahan yang menyentuh GitHub, akun, publikasi, domain, atau server hanya dapat dilakukan jika koneksi dan izin yang diperlukan tersedia. Rincian ini tidak mengubah data secara otomatis.</div></div>';
 const anchor=$("output,[role=status]",p);(anchor||p).insertAdjacentElement("afterend",box);
 const action=$("[data-fungsi],[data-rincian],[data-aksi]",p);
 if(action){action.addEventListener("click",()=>{p.classList.add("pb-menu-aktif");box.open=true;},{capture:true});}
}
function init(){
 if(!functionPanels.length)return;
 const head=document.createElement("section");head.className="pb-menu-center pb_panel";head.id="pbMenuCenter";
 head.innerHTML='<div class="pb-menu-center-head"><div><small>PUSAT PENGENDALIAN MENU</small><h2>Daftar Menu dan Rincian Fungsi</h2><p>Pilih menu untuk membaca tujuan, data masukan, alur kerja, dan batas aksesnya.</p></div><span class="pb-menu-count"></span></div><div class="pb-menu-tools"><input type="search" class="pb-menu-search" placeholder="Cari nama menu atau fungsi…" aria-label="Cari menu"><select class="pb-menu-filter" aria-label="Filter status menu"><option value="">Semua menu</option><option value="dibuka">Rincian dibuka</option><option value="tertutup">Rincian ditutup</option></select><button type="button" class="pb-menu-open-all">Buka semua rincian</button><button type="button" class="pb-menu-close-all">Tutup semua rincian</button></div><p class="pb-menu-live" role="status" aria-live="polite">Menu siap digunakan.</p>';
 const main=$("main.isi")||$("main")||document.body;const hero=$(".pb_hero",main);(hero||main.firstElementChild)?.insertAdjacentElement("afterend",head);
 function count(){head.querySelector(".pb-menu-count").textContent=functionPanels.length+" MENU TERDAFTAR";}
 function filter(){const q=head.querySelector(".pb-menu-search").value.toLocaleLowerCase("id"),f=head.querySelector(".pb-menu-filter").value;let n=0;functionPanels.forEach(p=>{const d=$(".pb-menu-detail",p),match=(!q||p.textContent.toLocaleLowerCase("id").includes(q))&&(!f||(f==="dibuka"?d.open:!d.open));p.hidden=!match;if(match)n++;});head.querySelector(".pb-menu-live").textContent=n+" dari "+functionPanels.length+" menu ditampilkan.";}
 function all(open){functionPanels.forEach(p=>{$(".pb-menu-detail",p).open=open;p.hidden=false;});filter();}
 function focusMenu(p){p.scrollIntoView({behavior:"smooth",block:"start"});$(".pb-menu-detail",p).open=true;}
 function cardList(){functionPanels.forEach((p,i)=>{enrich(p,i);const b=document.createElement("button");b.type="button";b.className="pb-menu-jump";b.textContent=(String(i+1).padStart(3,"0"))+" · "+titleOf(p);b.addEventListener("click",()=>focusMenu(p));head.querySelector(".pb-menu-live").before();});}
 function makeIndex(){const list=document.createElement("div");list.className="pb-menu-index";functionPanels.forEach((p,i)=>{enrich(p,i);const b=document.createElement("button");b.type="button";b.className="pb-menu-jump";b.textContent=String(i+1).padStart(3,"0")+" · "+titleOf(p);b.addEventListener("click",()=>focusMenu(p));list.append(b);});head.append(list);}
 head.querySelector(".pb-menu-search").addEventListener("input",filter);head.querySelector(".pb-menu-filter").addEventListener("change",filter);
 head.querySelector(".pb-menu-open-all").addEventListener("click",()=>all(true));head.querySelector(".pb-menu-close-all").addEventListener("click",()=>all(false));
 count();makeIndex();filter();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();