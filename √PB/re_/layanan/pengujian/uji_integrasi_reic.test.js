"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const {spawn}=require("node:child_process");
const fs=require("node:fs");
const os=require("node:os");
const path=require("node:path");
const net=require("node:net");

async function portKosong(){
  const peladen=net.createServer();
  await new Promise((selesai,gagal)=>peladen.listen(0,"127.0.0.1",selesai).once("error",gagal));
  const port=peladen.address().port;
  await new Promise((selesai,gagal)=>peladen.close(e=>e?gagal(e):selesai()));
  return port;
}

test("uji integrasi layanan REIC",async t=>{
  const port=await portKosong();
  const sementara=fs.mkdtempSync(path.join(os.tmpdir(),"uji-reic-"));
  const alamat="http://127.0.0.1:"+port;
  const proses=spawn(process.execPath,["server.js"],{
    cwd:path.resolve(__dirname,".."),
    env:{...process.env,PORT:String(port),NODE_ENV:"test",REIC_DATABASE:path.join(sementara,"reic.sqlite"),REIC_KUNCI_TANDA_TANGAN:"kunci_uji_acak_yang_cukup_panjang_untuk_penandatanganan_token",REIC_SALT:"garam_uji_acak_khusus_yang_cukup_panjang_untuk_hash",REIC_PEMILIK_EMAIL:"pemilik@planetbintang.test",REIC_PEMILIK_KATA_SANDI:"KataSandiPemilikUji2026"}
  });
  let keluaran="";
  proses.stdout.on("data",x=>keluaran+=x);
  proses.stderr.on("data",x=>keluaran+=x);
  t.after(async()=>{
    if(proses.exitCode===null){proses.kill("SIGTERM");await new Promise(selesai=>proses.once("exit",selesai))}
    fs.rmSync(sementara,{recursive:true,force:true});
  });
  let siap=false;
  for(let i=0;i<100;i++){
    if(proses.exitCode!==null)break;
    try{const r=await fetch(alamat+"/api/reic/v1/kesehatan");if(r.ok){siap=true;break}}catch{}
    await new Promise(selesai=>setTimeout(selesai,50));
  }
  assert.equal(siap,true,"Layanan gagal dimulai: "+keluaran);
  const kirim=async(rute,opsi={})=>fetch(alamat+"/api/reic/v1"+rute,{...opsi,headers:{"Content-Type":"application/json",...(opsi.headers||{})}});
  let r=await kirim("/registrasi",{method:"POST",body:JSON.stringify({nama:"Pengguna Uji",email:"uji@planetbintang.test",kata_sandi:"KataSandiUji2026"})});
  assert.equal(r.status,201);
  r=await kirim("/registrasi",{method:"POST",body:JSON.stringify({nama:"Pengguna Panjang",email:"panjang@planetbintang.test",kata_sandi:"A".repeat(257)})});
  assert.equal(r.status,400,"Kata sandi registrasi terlalu panjang harus ditolak");
  r=await kirim("/registrasi",{method:"POST",body:JSON.stringify({nama:"Pengguna Uji",email:"uji@planetbintang.test",kata_sandi:"KataSandiUji2026"})});
  assert.equal(r.status,409);
  r=await kirim("/masuk",{method:"POST",body:JSON.stringify({email:"uji@planetbintang.test",kata_sandi:"KataSandiUji2026"})});
  assert.equal(r.status,200);
  r=await kirim("/masuk",{method:"POST",body:JSON.stringify({email:"uji@planetbintang.test",kata_sandi:"A".repeat(257)})});
  assert.equal(r.status,401,"Kata sandi masuk terlalu panjang harus ditolak");
  r=await kirim("/masuk",{method:"POST",body:JSON.stringify({email:"uji@planetbintang.test",kata_sandi:"KataSandiUji2026"})});
  assert.equal(r.status,200);
  const masuk=await r.json(),otorisasi={Authorization:"Bearer "+masuk.token};
  assert.equal(masuk.pengguna.peran,"pengguna");

  r=await kirim("/data",{method:"POST",headers:otorisasi,body:JSON.stringify({koleksi:"prompt",data:{judul:"Prompt uji",isi:"Simpan permanen"}})});
  assert.equal(r.status,201);
  const catatan=await r.json();
  r=await kirim("/data?koleksi=prompt",{headers:otorisasi});
  assert.equal(r.status,200);
  assert.equal((await r.json()).data[0].data.isi,"Simpan permanen");
  r=await kirim("/registrasi",{method:"POST",body:JSON.stringify({nama:"Pengguna Kedua",email:"kedua@planetbintang.test",kata_sandi:"KataSandiKedua2026"})});
  assert.equal(r.status,201);
  r=await kirim("/masuk",{method:"POST",body:JSON.stringify({email:"kedua@planetbintang.test",kata_sandi:"KataSandiKedua2026"})});
  assert.equal(r.status,200);
  const masukKedua=await r.json(),otorisasiKedua={Authorization:"Bearer "+masukKedua.token};
  r=await kirim("/data/"+catatan.id,{headers:otorisasiKedua});
  assert.equal(r.status,404,"Akun lain tidak boleh membaca catatan pengguna");
  r=await kirim("/data/"+catatan.id,{method:"PUT",headers:otorisasiKedua,body:JSON.stringify({data:{isi:"diubah akun lain"}})});
  assert.equal(r.status,404,"Akun lain tidak boleh mengganti catatan pengguna");
  r=await kirim("/data/"+catatan.id,{method:"DELETE",headers:otorisasiKedua});
  assert.equal(r.status,404,"Akun lain tidak boleh menghapus catatan pengguna");
  r=await kirim("/data/"+catatan.id,{method:"PUT",headers:otorisasi,body:JSON.stringify({data:{judul:"Prompt diperbarui",isi:"PUT"}})});
  assert.equal(r.status,200);
  assert.equal((await r.json()).versi,2);
  r=await kirim("/data/"+catatan.id,{method:"PATCH",headers:otorisasi,body:JSON.stringify({data:{status:"aktif"}})});
  assert.equal(r.status,200);
  assert.equal((await r.json()).data.isi,"PUT");
  r=await kirim("/data/"+catatan.id,{method:"DELETE",headers:otorisasi});
  assert.equal(r.status,200);
  r=await kirim("/data/"+catatan.id,{headers:otorisasi});
  assert.equal(r.status,404);

  r=await kirim("/profil",{headers:otorisasi});
  assert.equal(r.status,200);
  r=await kirim("/profil",{method:"PATCH",headers:otorisasi,body:JSON.stringify({nama:"Nama Uji Diperbarui",biografi:"Pemeriksaan integrasi"})});
  assert.equal(r.status,200);
  r=await kirim("/profil",{headers:otorisasi});
  assert.equal((await r.json()).pengguna.nama,"Nama Uji Diperbarui");
  r=await kirim("/organisasi/pengelolaan",{headers:otorisasi});
  assert.equal(r.status,403,"Pengguna biasa tidak boleh membuka pengelolaan organisasi");
  r=await kirim("/keluar",{method:"POST",headers:otorisasi});
  assert.equal(r.status,200);
  r=await kirim("/profil",{headers:otorisasi});
  assert.equal(r.status,401,"Token yang dicabut tidak boleh digunakan kembali");
  r=await kirim("/masuk",{method:"POST",body:JSON.stringify({email:"pemilik@planetbintang.test",kata_sandi:"KataSandiPemilikUji2026"})});
  assert.equal(r.status,200);
  const pemilik=await r.json();
  r=await kirim("/organisasi/pengelolaan",{headers:{Authorization:"Bearer "+pemilik.token}});
  assert.equal(r.status,200,"Pemilik harus dapat membuka pengelolaan organisasi");
  r=await kirim("/rute_tidak_ada");
  assert.equal(r.status,404);
  let statusTerakhir=0;
  for(let i=0;i<35;i++){const x=await kirim("/kesehatan");statusTerakhir=x.status;if(statusTerakhir===429)break}
  assert.equal(statusTerakhir,429,"Pembatasan permintaan harus mengembalikan HTTP 429");
});
