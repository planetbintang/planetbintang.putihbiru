import test from "node:test";
import assert from "node:assert/strict";
import {bacaPemetaanHost, sahkanAlamat, sahkanNamaHost, tulisPemetaanHost} from "../√PB/re_/pebe/pemetaan_host.js";

test("menerima IPv4 dan IPv6 yang sah",()=>{
  assert.equal(sahkanAlamat("127.0.0.1"),true);
  assert.equal(sahkanAlamat("256.1.1.1"),false);
  assert.equal(sahkanAlamat("::1"),true);
  assert.equal(sahkanAlamat("not-an-ip"),false);
});

test("memvalidasi nama host",()=>{
  assert.equal(sahkanNamaHost("localhost"),true);
  assert.equal(sahkanNamaHost("planetbintang.com"),true);
  assert.equal(sahkanNamaHost("-tidak-sah.com"),false);
  assert.equal(sahkanNamaHost("nama..com"),false);
});

test("membaca komentar, alamat, alias, dan baris kosong",()=>{
  const r=bacaPemetaanHost("# pusat\n127.0.0.1 localhost lokal # loopback\n::1 localhost6\n");
  assert.equal(r.sah,true);
  assert.deepEqual(r.pemetaan.map(x=>x.host),["localhost","lokal","localhost6"]);
});

test("menolak alamat salah dan nama host ganda",()=>{
  const r=bacaPemetaanHost("300.1.1.1 salah.com\n127.0.0.1 sama.com\n127.0.0.2 sama.com");
  assert.equal(r.sah,false);
  assert.equal(r.kesalahan.length,2);
});

test("menulis kembali pemetaan yang sah",()=>{
  const sumber="127.0.0.1 localhost\n::1 localhost6\n";
  const r=bacaPemetaanHost(sumber);
  assert.equal(tulisPemetaanHost(r.pemetaan),"127.0.0.1 localhost\n::1 localhost6\n");
});
