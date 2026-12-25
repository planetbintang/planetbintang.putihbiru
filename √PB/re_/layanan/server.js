"use strict";
const express=require("express"),helmet=require("helmet"),Database=require("better-sqlite3"),crypto=require("node:crypto"),fs=require("node:fs"),path=require("node:path");
const env=(n,d="")=>process.env[n]||d,PORT=Number(env("PORT","8787")),API="/api/reic/v1",dbPath=path.resolve(env("REIC_DATABASE","./data/reic.sqlite"));
const secret=env("REIC_KUNCI_TANDA_TANGAN"),salt=env("REIC_SALT");
if(secret.length<40||secret.toLowerCase().startsWith("ganti_")){console.error("REIC_KUNCI_TANDA_TANGAN wajib berupa rahasia acak minimal 40 karakter.");process.exit(1)}
if(salt.length<32||salt.toLowerCase().startsWith("ganti_")){console.error("REIC_SALT wajib berupa nilai acak minimal 32 karakter.");process.exit(1)}
if(!Number.isInteger(PORT)||PORT<0||PORT>65535){console.error("PORT tidak sah.");process.exit(1)}
fs.mkdirSync(path.dirname(dbPath),{recursive:true});const db=new Database(dbPath);db.pragma("journal_mode = WAL");db.pragma("foreign_keys = ON");db.exec(fs.readFileSync(path.join(__dirname,"skema_basis_data.sql"),"utf8"));

for (const kolom of ["nama_tampilan TEXT","biografi TEXT NOT NULL DEFAULT ''","situs TEXT NOT NULL DEFAULT ''","preferensi TEXT NOT NULL DEFAULT '{}'"]) {
  try { db.exec("ALTER TABLE pengguna ADD COLUMN " + kolom); } catch (galat) { if (!String(galat.message).includes("duplicate column")) throw galat; }
}
const app=express();app.disable("x-powered-by");app.set("trust proxy",env("REIC_PROXY_TRUST","loopback"));app.use(helmet());app.use(express.json({limit:"256kb",strict:true}));app.use((req,res,next)=>{res.setHeader("Cache-Control","no-store");next()});
const limit=new Map();app.use(API,(req,res,next)=>{const k=req.ip+":"+req.path,n=Date.now(),v=limit.get(k)||{n:0,t:n};if(n-v.t>60000){v.n=0;v.t=n}if(++v.n>30)return res.status(429).json({pesan:"Terlalu banyak permintaan."});limit.set(k,v);if(limit.size>5000){for(const key of limit.keys()){limit.delete(key);if(limit.size<=4000)break}}next()});
const hash=s=>crypto.scryptSync(s,salt,64).toString("hex"),safe=(a,b)=>{const x=Buffer.from(hash(a),"hex"),y=Buffer.from(b,"hex");return x.length===y.length&&crypto.timingSafeEqual(x,y)};
const sign=u=>{const p=Buffer.from(JSON.stringify({sub:u.id,jti:crypto.randomUUID(),exp:Math.floor(Date.now()/1000)+28800})).toString("base64url");return p+"."+crypto.createHmac("sha256",secret).update(p).digest("base64url")};
function auth(req,res,next){const [p,s]=(req.headers.authorization||"").replace(/^Bearer\s+/i,"").split(".");try{const expected=crypto.createHmac("sha256",secret).update(p).digest(),actual=Buffer.from(s,"base64url");if(!p||actual.length!==expected.length||!crypto.timingSafeEqual(actual,expected))throw Error();const d=JSON.parse(Buffer.from(p,"base64url"));if(d.exp<Date.now()/1000)throw Error();req.user=db.prepare("SELECT id,nama,email,peran,status FROM pengguna WHERE id=?").get(d.sub);const sesi=db.prepare("SELECT id FROM sesi WHERE id=? AND pengguna_id=? AND dicabut=0 AND kadaluarsa>?").get(d.jti,d.sub,Math.floor(Date.now()/1000));if(!req.user||req.user.status!=="aktif"||!sesi)throw Error();next()}catch{return res.status(401).json({pesan:"Sesi tidak sah atau berakhir."})}}
const role=(...r)=>(q,s,n)=>r.includes(q.user.peran)?n():s.status(403).json({pesan:"Izin tidak mencukupi."});
const audit=(q,jenis,detail={})=>db.prepare("INSERT INTO audit(pengguna_id,jenis,halaman,alamat_ip,detail) VALUES(?,?,?,?,?)").run(q.user?.id||null,jenis,String(q.body?.halaman||"").slice(0,500),q.ip,JSON.stringify(detail).slice(0,4000));
const emailOK=s=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
app.get(API+"/kesehatan",(q,s)=>s.json({layanan:"REIC",status:"aktif",waktu:new Date().toISOString(),versi:"1.0.0"}));
app.post(API+"/registrasi",(q,s)=>{const nama=String(q.body.nama||"").trim().slice(0,100),email=String(q.body.email||"").trim().toLowerCase(),pw=String(q.body.kata_sandi||"");if(nama.length<2||!emailOK(email)||pw.length<12||pw.length>256)return s.status(400).json({pesan:"Nama, email sah, dan kata sandi minimal 12 karakter wajib diisi."});try{const x=db.prepare("INSERT INTO pengguna(nama,email,hash_sandi) VALUES(?,?,?)").run(nama,email,hash(pw));s.status(201).json({pesan:"Akun dibuat. Silakan masuk.",pengguna:db.prepare("SELECT id,nama,email,peran,status FROM pengguna WHERE id=?").get(x.lastInsertRowid)})}catch(e){s.status(409).json({pesan:"Akun tidak dapat dibuat dengan data tersebut."})}});
app.post(API+"/masuk",(q,s)=>{const email=String(q.body.email||"").trim().toLowerCase(),pw=String(q.body.kata_sandi||""),u=db.prepare("SELECT * FROM pengguna WHERE email=?").get(email);if(pw.length>256||!u||u.status!=="aktif"||!safe(pw,u.hash_sandi))return s.status(401).json({pesan:"Email atau kata sandi tidak sesuai."});db.prepare("UPDATE pengguna SET masuk_terakhir=CURRENT_TIMESTAMP WHERE id=?").run(u.id);const user={id:u.id,nama:u.nama,email:u.email,peran:u.peran,status:u.status};const token=sign(user),jti=JSON.parse(Buffer.from(token.split(".")[0],"base64url").toString("utf8")).jti;db.prepare("INSERT INTO sesi(id,pengguna_id,kadaluarsa) VALUES(?,?,?)").run(jti,user.id,Math.floor(Date.now()/1000)+28800);s.json({token,pengguna:user})});
app.get(API+"/profil",auth,(q,s)=>s.json({pengguna:q.user}));
app.post(API+"/keluar",auth,(q,s)=>{const p=JSON.parse(Buffer.from((q.headers.authorization||"").replace(/^Bearer\s+/i,"").split(".")[0],"base64url"));db.prepare("UPDATE sesi SET dicabut=1 WHERE id=?").run(p.jti);audit(q,"keluar");s.json({pesan:"Sesi berhasil dicabut."})});
app.post(API+"/pemulihan",(q,s)=>s.json({pesan:"Permintaan diterima. Pemulihan akun belum diaktifkan pada layanan ini."}));
app.post(API+"/aktivitas",auth,(q,s)=>{audit(q,String(q.body.jenis||"aktivitas").slice(0,80),{judul:String(q.body.judul||"").slice(0,160)});s.status(202).json({diterima:true})});

app.patch(API+"/profil",auth,(q,s)=>{const nama=String(q.body.nama||q.user.nama).trim().slice(0,100),tampilan=String(q.body.nama_tampilan||"").trim().slice(0,100),bio=String(q.body.biografi||"").slice(0,1000),situs=String(q.body.situs||"").slice(0,240);if(nama.length<2)return s.status(400).json({pesan:"Nama minimal dua karakter."});db.prepare("UPDATE pengguna SET nama=?,nama_tampilan=?,biografi=?,situs=? WHERE id=?").run(nama,tampilan,bio,situs,q.user.id);audit(q,"profil_diperbarui");s.json({tersimpan:true})});

app.get(API+"/preferensi",auth,(q,s)=>{const row=db.prepare("SELECT preferensi FROM pengguna WHERE id=?").get(q.user.id);let data={};try{data=JSON.parse(row.preferensi||"{}")}catch{}s.json({preferensi:data})});
app.patch(API+"/preferensi",auth,(q,s)=>{const data={bahasa:String(q.body.bahasa||"id").slice(0,12),zona_waktu:String(q.body.zona_waktu||"Asia/Jakarta").slice(0,80),notifikasi:!!q.body.notifikasi};db.prepare("UPDATE pengguna SET preferensi=? WHERE id=?").run(JSON.stringify(data),q.user.id);audit(q,"preferensi_diperbarui");s.json({tersimpan:true,preferensi:data})});

app.post(API+"/kata_sandi",auth,(q,s)=>{const lama=String(q.body.kata_sandi_lama||""),baru=String(q.body.kata_sandi_baru||""),u=db.prepare("SELECT hash_sandi FROM pengguna WHERE id=?").get(q.user.id);if(lama.length>256||!safe(lama,u.hash_sandi))return s.status(401).json({pesan:"Kata sandi lama tidak sesuai."});if(baru.length<12||baru.length>256)return s.status(400).json({pesan:"Kata sandi baru minimal 12 karakter."});db.prepare("UPDATE pengguna SET hash_sandi=? WHERE id=?").run(hash(baru),q.user.id);audit(q,"kata_sandi_diperbarui");s.json({tersimpan:true})});
app.get(API+"/sesi",auth,(q,s)=>{const daftar=db.prepare("SELECT id,dibuat_pada,kadaluarsa,dicabut FROM sesi WHERE pengguna_id=? AND dicabut=0 AND kadaluarsa>? ORDER BY dibuat_pada DESC").all(q.user.id,Math.floor(Date.now()/1000));s.json({sesi:daftar})});
app.delete(API+"/sesi/lain",auth,(q,s)=>{const token=(q.headers.authorization||"").replace(/^Bearer\s+/i,"").split(".")[0],data=JSON.parse(Buffer.from(token,"base64url").toString("utf8"));db.prepare("UPDATE sesi SET dicabut=1 WHERE pengguna_id=? AND id<>?").run(q.user.id,data.jti);audit(q,"sesi_lain_dicabut");s.json({tersimpan:true})});
app.get(API+"/aktivitas",auth,(q,s)=>{const batas=Math.min(200,Math.max(1,Number(q.query.batas)||50)),daftar=db.prepare("SELECT jenis,halaman,detail,dibuat_pada AS waktu FROM audit WHERE pengguna_id=? ORDER BY id DESC LIMIT ?").all(q.user.id,batas);s.json({aktivitas:daftar})});
app.get(API+"/organisasi/pengelolaan",auth,role("pemilik","administrator"),(q,s)=>{const jumlah=db.prepare("SELECT COUNT(*) AS n FROM pengguna").get().n,aktif=db.prepare("SELECT COUNT(*) AS n FROM pengguna WHERE status='aktif'").get().n,aktivitas=db.prepare("SELECT COUNT(*) AS n FROM audit").get().n;s.json({peran:q.user.peran,nama_organisasi:"PlanetBintang",jumlah_pengguna:jumlah,jumlah_aktif:aktif,jumlah_aktivitas:aktivitas})});
app.get(API+"/organisasi/pengguna",auth,role("pemilik","administrator"),(q,s)=>s.json({pengguna:db.prepare("SELECT id,nama,email,peran,status,dibuat_pada FROM pengguna ORDER BY id DESC LIMIT 500").all()}));
app.get(API+"/organisasi/aktivitas",auth,role("pemilik","administrator"),(q,s)=>{const batas=Math.min(1000,Math.max(1,Number(q.query.batas)||100));s.json({aktivitas:db.prepare("SELECT a.jenis,a.halaman,a.dibuat_pada AS waktu,p.nama AS pengguna FROM audit a LEFT JOIN pengguna p ON p.id=a.pengguna_id ORDER BY a.id DESC LIMIT ?").all(batas)})});
app.get(API+"/organisasi/peran",auth,role("pemilik","administrator"),(q,s)=>s.json({peran:[{nama:"Pengguna",keterangan:"Menggunakan fitur publik dan akun sendiri."},{nama:"Pengurus",keterangan:"Peran operasional yang dapat dikembangkan dengan izin terperinci."},{nama:"Administrator",keterangan:"Mengelola akun dan audit organisasi."},{nama:"Pemilik",keterangan:"Kewenangan utama; tidak dapat diberikan melalui panel organisasi."}]}));
app.patch(API+"/organisasi/pengguna/:id",auth,role("pemilik","administrator"),(q,s)=>{const id=Number(q.params.id),target=db.prepare("SELECT id,peran,status FROM pengguna WHERE id=?").get(id);if(!target)return s.status(404).json({pesan:"Pengguna tidak ditemukan."});if(target.peran==="pemilik")return s.status(403).json({pesan:"Akun pemilik utama tidak dapat diubah melalui panel ini."});if(q.body.peran!==undefined){const peran=String(q.body.peran);if(!["pengguna","pengurus","administrator"].includes(peran))return s.status(400).json({pesan:"Peran tidak diizinkan."});db.prepare("UPDATE pengguna SET peran=? WHERE id=?").run(peran,id)}if(q.body.status!==undefined){const status=q.body.status==="aktif"?"aktif":"ditangguhkan";db.prepare("UPDATE pengguna SET status=? WHERE id=?").run(status,id)}audit(q,"akun_organisasi_diperbarui",{id,peran:q.body.peran,status:q.body.status});s.json({tersimpan:true})});

app.get(API+"/audit",auth,role("pemilik","administrator"),(q,s)=>s.json({catatan:db.prepare("SELECT a.*,p.nama,p.email FROM audit a LEFT JOIN pengguna p ON p.id=a.pengguna_id ORDER BY a.id DESC LIMIT 500").all()}));
app.get(API+"/dokumentasi/sesi",auth,(q,s)=>s.json({catatan:db.prepare("SELECT * FROM dokumentasi_sesi WHERE pengguna_id=? OR ? IN ('pemilik','administrator') ORDER BY id DESC LIMIT 100").all(q.user.id,q.user.peran)}));
app.post(API+"/dokumentasi/sesi",auth,(q,s)=>{const repo=String(q.body.repo||""),branch=String(q.body.cabang||"");if(repo!=="planetbintang/planetbintang.putihbiru"||branch!=="io")return s.status(403).json({pesan:"Ruang lingkup repositori tidak diizinkan."});const x=db.prepare("INSERT INTO dokumentasi_sesi(pengguna_id,repo,cabang,status,ringkasan,isi) VALUES(?,?,?,?,?,?)").run(q.user.id,repo,branch,String(q.body.status||"tercatat").slice(0,60),String(q.body.ringkasan||"").slice(0,1000),JSON.stringify(q.body.validasi||[]).slice(0,12000));audit(q,"dokumentasi_sesi_disimpan",{id:x.lastInsertRowid});s.status(201).json({id:x.lastInsertRowid,tersimpan:true})});
const dibatalkan=new Set();
app.post(API+"/pembangunan/pemindaian",auth,role("pemilik","administrator"),(q,s)=>{const id=crypto.randomUUID();db.prepare("INSERT INTO pekerjaan(id,pengguna_id,jenis,status) VALUES(?,?,?,'menunggu')").run(id,q.user.id,"pemindaian_repositori");setImmediate(async()=>{try{if(dibatalkan.has(id)){dibatalkan.delete(id);return}db.prepare("UPDATE pekerjaan SET status='berjalan',mulai_pada=CURRENT_TIMESTAMP WHERE id=?").run(id);const r=await fetch("https://api.github.com/repos/planetbintang/planetbintang.putihbiru/git/trees/io?recursive=1",{headers:{Accept:"application/vnd.github+json","User-Agent":"PlanetBintang-REIC"}});if(!r.ok)throw Error("GitHub API "+r.status);const tree=await r.json();if(tree.truncated)throw Error("Pohon repositori terpotong.");const files=(tree.tree||[]).filter(x=>x.type==="blob"&&x.path.startsWith("√PB/re_/"));if(dibatalkan.has(id)){dibatalkan.delete(id);return}db.prepare("UPDATE pekerjaan SET status='selesai',hasil=?,selesai_pada=CURRENT_TIMESTAMP WHERE id=?").run(JSON.stringify({jumlah_berkas:files.length,sha_pohon:tree.sha,cabang:"io"}),id)}catch(e){if(dibatalkan.has(id)){dibatalkan.delete(id);return}db.prepare("UPDATE pekerjaan SET status='gagal',hasil=?,selesai_pada=CURRENT_TIMESTAMP WHERE id=?").run(JSON.stringify({pesan:e.message}),id)}});audit(q,"pekerjaan_pemindaian_dibuat",{id});s.status(202).json({id,status:"menunggu"})});
app.get(API+"/pembangunan",auth,role("pemilik","administrator"),(q,s)=>s.json({pekerjaan:db.prepare("SELECT * FROM pekerjaan ORDER BY dibuat_pada DESC LIMIT 100").all()}));
app.get(API+"/pembangunan/:id",auth,role("pemilik","administrator"),(q,s)=>{const p=db.prepare("SELECT * FROM pekerjaan WHERE id=?").get(q.params.id);p?s.json({pekerjaan:p}):s.status(404).json({pesan:"Pekerjaan tidak ditemukan."})});
app.post(API+"/pembangunan/:id/hentikan",auth,role("pemilik","administrator"),(q,s)=>{const p=db.prepare("SELECT * FROM pekerjaan WHERE id=?").get(q.params.id);if(!p)return s.status(404).json({pesan:"Pekerjaan tidak ditemukan."});if(["selesai","gagal","dihentikan"].includes(p.status))return s.status(409).json({pesan:"Pekerjaan sudah berakhir."});dibatalkan.add(p.id);db.prepare("UPDATE pekerjaan SET status='dihentikan',selesai_pada=CURRENT_TIMESTAMP WHERE id=?").run(p.id);audit(q,"pekerjaan_dihentikan",{id:p.id});s.json({id:p.id,status:"dihentikan"})});

/* Penyimpanan data umum milik pengguna: seluruh operasi dibatasi oleh identitas sesi. */
const koleksiSah=x=>/^[a-zA-Z][a-zA-Z0-9_]{1,63}$/.test(String(x||""));
const dataSah=x=>x!==null&&typeof x==="object"&&!Array.isArray(x)&&Object.keys(x).every(k=>!["__proto__","prototype","constructor"].includes(k));
const bacaData=x=>{try{return JSON.parse(x)}catch{return {}}};
const ukuranData=x=>Buffer.byteLength(JSON.stringify(x),"utf8");
app.get(API+"/data",auth,(q,s)=>{
  const koleksi=String(q.query.koleksi||"");
  if(!koleksiSah(koleksi))return s.status(400).json({pesan:"Nama koleksi tidak sah."});
  const batas=Math.min(200,Math.max(1,Number(q.query.batas)||50));
  const daftar=db.prepare("SELECT id,koleksi,data,versi,dibuat_pada,diperbarui_pada FROM data_pengguna WHERE pengguna_id=? AND koleksi=? ORDER BY diperbarui_pada DESC LIMIT ?").all(q.user.id,koleksi,batas);
  s.json({data:daftar.map(x=>({...x,data:bacaData(x.data)}))});
});
app.post(API+"/data",auth,(q,s)=>{
  const koleksi=String(q.body.koleksi||""),isi=q.body.data;
  if(!koleksiSah(koleksi)||!dataSah(isi))return s.status(400).json({pesan:"Koleksi atau bentuk data tidak sah."});
  if(ukuranData(isi)>65536)return s.status(413).json({pesan:"Satu catatan dibatasi 64 KB."});
  const id=crypto.randomUUID();
  db.prepare("INSERT INTO data_pengguna(id,pengguna_id,koleksi,data) VALUES(?,?,?,?)").run(id,q.user.id,koleksi,JSON.stringify(isi));
  audit(q,"data_dibuat",{id,koleksi});
  s.status(201).json({id,koleksi,data:isi,versi:1,tersimpan:true});
});
app.get(API+"/data/:id",auth,(q,s)=>{
  const x=db.prepare("SELECT id,koleksi,data,versi,dibuat_pada,diperbarui_pada FROM data_pengguna WHERE id=? AND pengguna_id=?").get(q.params.id,q.user.id);
  if(!x)return s.status(404).json({pesan:"Data tidak ditemukan."});
  s.json({...x,data:bacaData(x.data)});
});
app.put(API+"/data/:id",auth,(q,s)=>{
  const isi=q.body.data;
  if(!dataSah(isi))return s.status(400).json({pesan:"Data pengganti harus berupa objek."});
  if(ukuranData(isi)>65536)return s.status(413).json({pesan:"Satu catatan dibatasi 64 KB."});
  const x=db.prepare("SELECT koleksi,versi FROM data_pengguna WHERE id=? AND pengguna_id=?").get(q.params.id,q.user.id);
  if(!x)return s.status(404).json({pesan:"Data tidak ditemukan."});
  if(q.body.versi!==undefined&&Number(q.body.versi)!==x.versi)return s.status(409).json({pesan:"Data telah berubah. Muat ulang sebelum menyimpan."});
  db.prepare("UPDATE data_pengguna SET data=?,versi=versi+1,diperbarui_pada=CURRENT_TIMESTAMP WHERE id=? AND pengguna_id=?").run(JSON.stringify(isi),q.params.id,q.user.id);
  audit(q,"data_diganti",{id:q.params.id,koleksi:x.koleksi});
  s.json({id:q.params.id,koleksi:x.koleksi,data:isi,versi:x.versi+1,tersimpan:true});
});
app.patch(API+"/data/:id",auth,(q,s)=>{
  const perubahan=q.body.data;
  if(!dataSah(perubahan))return s.status(400).json({pesan:"Perubahan harus berupa objek."});
  const x=db.prepare("SELECT koleksi,data,versi FROM data_pengguna WHERE id=? AND pengguna_id=?").get(q.params.id,q.user.id);
  if(!x)return s.status(404).json({pesan:"Data tidak ditemukan."});
  if(q.body.versi!==undefined&&Number(q.body.versi)!==x.versi)return s.status(409).json({pesan:"Data telah berubah. Muat ulang sebelum menyimpan."});
  const gabungan={...bacaData(x.data),...perubahan};
  if(ukuranData(gabungan)>65536)return s.status(413).json({pesan:"Satu catatan dibatasi 64 KB."});
  db.prepare("UPDATE data_pengguna SET data=?,versi=versi+1,diperbarui_pada=CURRENT_TIMESTAMP WHERE id=? AND pengguna_id=?").run(JSON.stringify(gabungan),q.params.id,q.user.id);
  audit(q,"data_diperbarui",{id:q.params.id,koleksi:x.koleksi});
  s.json({id:q.params.id,koleksi:x.koleksi,data:gabungan,versi:x.versi+1,tersimpan:true});
});
app.delete(API+"/data/:id",auth,(q,s)=>{
  const x=db.prepare("SELECT koleksi FROM data_pengguna WHERE id=? AND pengguna_id=?").get(q.params.id,q.user.id);
  if(!x)return s.status(404).json({pesan:"Data tidak ditemukan."});
  db.prepare("DELETE FROM data_pengguna WHERE id=? AND pengguna_id=?").run(q.params.id,q.user.id);
  audit(q,"data_dihapus",{id:q.params.id,koleksi:x.koleksi});
  s.json({id:q.params.id,dihapus:true});
});

const ownerEmail=env("REIC_PEMILIK_EMAIL").trim().toLowerCase(),ownerPw=env("REIC_PEMILIK_KATA_SANDI");
if((ownerEmail&&!ownerPw)||(!ownerEmail&&ownerPw)){console.error("REIC_PEMILIK_EMAIL dan REIC_PEMILIK_KATA_SANDI harus diatur bersama.");process.exit(1)}
if(ownerEmail&&(!emailOK(ownerEmail)||ownerPw.length<12||ownerPw.length>256)){console.error("Konfigurasi akun pemilik tidak sah; periksa email dan kata sandi 12 sampai 256 karakter.");process.exit(1)}
if(ownerEmail&&!db.prepare("SELECT id FROM pengguna WHERE email=?").get(ownerEmail))db.prepare("INSERT INTO pengguna(nama,email,hash_sandi,peran) VALUES(?,?,?,'pemilik')").run(env("REIC_PEMILIK_NAMA","Pemilik PlanetBintang"),ownerEmail,hash(ownerPw));
app.use((q,s)=>s.status(404).json({pesan:"Rute layanan tidak ditemukan."}));
app.use((e,q,s,n)=>{if(s.headersSent)return n(e);const kode=e.status&&e.status>=400&&e.status<600?e.status:500;if(kode===500)console.error("Kesalahan layanan:",e.message);s.status(kode).json({pesan:kode===413?"Ukuran permintaan terlalu besar.":kode===400?"Format permintaan tidak sah.":"Terjadi kesalahan layanan."})});
const server=app.listen(PORT,()=>console.log("Layanan REIC aktif pada port "+PORT));
for(const sinyal of ["SIGINT","SIGTERM"])process.on(sinyal,()=>server.close(()=>{db.close();process.exit(0)}));
