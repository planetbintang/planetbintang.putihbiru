"use strict";
const Database=require("better-sqlite3");
const fs=require("node:fs");
const path=require("node:path");
const sumber=path.resolve(process.env.REIC_DATABASE||"./data/reic.sqlite");
const tujuan=path.resolve(process.env.REIC_CADANGAN||path.join(path.dirname(sumber),"cadangan"));
if(!fs.existsSync(sumber)){console.error("Basis data sumber tidak ditemukan.");process.exit(1)}
fs.mkdirSync(tujuan,{recursive:true,mode:0o700});
const waktu=new Date().toISOString().replace(/[:.]/g,"_");
const berkas=path.join(tujuan,"reic_"+waktu+".sqlite");
(async()=>{
 const db=new Database(sumber,{readonly:true,fileMustExist:true});
 try{
  await db.backup(berkas);
  fs.chmodSync(berkas,0o600);
  console.log("Cadangan konsisten selesai: "+berkas);
 }finally{db.close()}
})().catch(g=>{console.error("Pencadangan gagal:",g.message);process.exitCode=1});
