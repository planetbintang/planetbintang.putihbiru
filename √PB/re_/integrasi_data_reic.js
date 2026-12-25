(()=>{"use strict";
const dasar="/api/reic/v1",kunci="reic_sesi_pengguna";
const token=()=>{try{return JSON.parse(sessionStorage.getItem(kunci)||"null")?.token||""}catch{return ""}};
async function kirim(m,jalur,isi){
 const t=token();if(!t)throw Error("Masuk terlebih dahulu untuk menyimpan data.");
 const pilihan={method:m,credentials:"same-origin",headers:{Accept:"application/json",Authorization:"Bearer "+t}};
 if(isi!==undefined){pilihan.headers["Content-Type"]="application/json";pilihan.body=JSON.stringify(isi)}
 const r=await fetch(dasar+jalur,pilihan),d=await r.json().catch(()=>({}));
 if(!r.ok)throw Error(d.pesan||"Operasi penyimpanan gagal ("+r.status+").");
 return d;
}
const encode=x=>encodeURIComponent(String(x));
const api=Object.freeze({
 ambil:(koleksi,batas=50)=>kirim("GET","/data?koleksi="+encode(koleksi)+"&batas="+encode(batas)),
 baca:id=>kirim("GET","/data/"+encode(id)),
 buat:(koleksi,data)=>kirim("POST","/data",{koleksi,data}),
 ganti:(id,data,versi)=>kirim("PUT","/data/"+encode(id),{data,...(versi===undefined?{}:{versi})}),
 ubah:(id,data,versi)=>kirim("PATCH","/data/"+encode(id),{data,...(versi===undefined?{}:{versi})}),
 hapus:id=>kirim("DELETE","/data/"+encode(id)),
 simpanFormulir:async(form)=>{
  if(!(form instanceof HTMLFormElement))throw Error("Formulir tidak sah.");
  const data={};
  for(const [nama,nilai] of new FormData(form).entries()){
   if(/kata_sandi|password|token|rahasia|konfirmasi/i.test(nama)||nilai instanceof File)continue;
   if(Object.prototype.hasOwnProperty.call(data,nama))data[nama]=Array.isArray(data[nama])?[...data[nama],String(nilai)]:[data[nama],String(nilai)];
   else data[nama]=String(nilai);
  }
  const koleksi=form.dataset.reicKoleksi;if(!koleksi)throw Error("Tambahkan data-reic-koleksi pada formulir.");
  const id=form.dataset.reicId;
  const hasil=id?await api.ganti(id,data):await api.buat(koleksi,data);
  if(hasil.id)form.dataset.reicId=hasil.id;
  form.dispatchEvent(new CustomEvent("reic:tersimpan",{detail:hasil}));
  return hasil;
 }
});
document.addEventListener("submit",async e=>{
 const form=e.target.closest?.("form[data-reic-koleksi]");if(!form)return;
 e.preventDefault();
 const tombol=form.querySelector('[type="submit"]');if(tombol)tombol.disabled=true;
 try{await api.simpanFormulir(form);form.dataset.reicStatus="tersimpan"}
 catch(g){form.dataset.reicStatus="gagal";const status=form.querySelector("[data-reic-status]");if(status)status.textContent=g.message;else console.error("REIC:",g.message)}
 finally{if(tombol)tombol.disabled=false}
});
window.PB_DATA_REIC=api;
})();